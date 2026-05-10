// Razorpay Test Mode Integration
// Test Key - replace with your own Razorpay test key from https://dashboard.razorpay.com/
const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_yourtestkeyhere';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function calculateTotalAmount(pricePerDay, startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
  return {
    days,
    pricePerDay: Number(pricePerDay),
    total: days * Number(pricePerDay),
    formatted: currencyFormatter.format(days * Number(pricePerDay)),
  };
}

export function openRazorpayCheckout({ amount, carTitle, user, onSuccess, onFailure }) {
  return new Promise((resolve, reject) => {
    if (!window.Razorpay) {
      const error = new Error('Razorpay SDK not loaded. Please refresh and try again.');
      if (onFailure) onFailure(error);
      reject(error);
      return;
    }

    const options = {
      key: RAZORPAY_KEY_ID,
      amount: amount * 100, // Razorpay expects paise
      currency: 'INR',
      name: 'DriveHub Rentals',
      description: `Booking for ${carTitle}`,
      image: '/vite.svg',
      handler: function (response) {
        const paymentData = {
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id || null,
          signature: response.razorpay_signature || null,
        };
        if (onSuccess) onSuccess(paymentData);
        resolve(paymentData);
      },
      prefill: {
        name: user?.displayName || '',
        email: user?.email || '',
      },
      theme: {
        color: '#0d6efd',
      },
      modal: {
        ondismiss: function () {
          const error = new Error('Payment cancelled by user.');
          if (onFailure) onFailure(error);
          reject(error);
        },
      },
      method: {
        upi: true,
        card: true,
        netbanking: true,
        wallet: true,
        emi: false,
        paylater: false,
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', function (response) {
      const error = new Error(response.error?.description || 'Payment failed.');
      if (onFailure) onFailure(error);
      reject(error);
    });
    rzp.open();
  });
}
