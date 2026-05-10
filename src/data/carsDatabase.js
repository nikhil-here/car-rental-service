const carsDatabase = [
  // Maruti Suzuki
  { make: 'Maruti Suzuki', model: 'Swift', segment: 'Hatchback', fuel: 'Petrol/Diesel', transmission: 'Manual/AMT' },
  { make: 'Maruti Suzuki', model: 'Baleno', segment: 'Hatchback', fuel: 'Petrol', transmission: 'Manual/CVT' },
  { make: 'Maruti Suzuki', model: 'Alto K10', segment: 'Hatchback', fuel: 'Petrol/CNG', transmission: 'Manual/AMT' },
  { make: 'Maruti Suzuki', model: 'WagonR', segment: 'Hatchback', fuel: 'Petrol/CNG', transmission: 'Manual/AMT' },
  { make: 'Maruti Suzuki', model: 'Celerio', segment: 'Hatchback', fuel: 'Petrol/CNG', transmission: 'Manual/AMT' },
  { make: 'Maruti Suzuki', model: 'Ignis', segment: 'Hatchback', fuel: 'Petrol', transmission: 'Manual/AMT' },
  { make: 'Maruti Suzuki', model: 'Dzire', segment: 'Sedan', fuel: 'Petrol/CNG', transmission: 'Manual/AMT' },
  { make: 'Maruti Suzuki', model: 'Ciaz', segment: 'Sedan', fuel: 'Petrol', transmission: 'Manual/Automatic' },
  { make: 'Maruti Suzuki', model: 'Brezza', segment: 'SUV', fuel: 'Petrol/CNG', transmission: 'Manual/Automatic' },
  { make: 'Maruti Suzuki', model: 'Grand Vitara', segment: 'SUV', fuel: 'Petrol/Hybrid', transmission: 'Manual/Automatic' },
  { make: 'Maruti Suzuki', model: 'Ertiga', segment: 'MPV', fuel: 'Petrol/CNG', transmission: 'Manual/Automatic' },
  { make: 'Maruti Suzuki', model: 'XL6', segment: 'MPV', fuel: 'Petrol/CNG', transmission: 'Manual/Automatic' },
  { make: 'Maruti Suzuki', model: 'Fronx', segment: 'SUV', fuel: 'Petrol/CNG', transmission: 'Manual/Automatic' },
  { make: 'Maruti Suzuki', model: 'Jimny', segment: 'SUV', fuel: 'Petrol', transmission: 'Manual/Automatic' },
  { make: 'Maruti Suzuki', model: 'Invicto', segment: 'MPV', fuel: 'Hybrid', transmission: 'Automatic' },

  // Hyundai
  { make: 'Hyundai', model: 'i20', segment: 'Hatchback', fuel: 'Petrol/Diesel', transmission: 'Manual/CVT/DCT' },
  { make: 'Hyundai', model: 'Grand i10 Nios', segment: 'Hatchback', fuel: 'Petrol/CNG', transmission: 'Manual/AMT' },
  { make: 'Hyundai', model: 'Aura', segment: 'Sedan', fuel: 'Petrol/CNG', transmission: 'Manual/AMT' },
  { make: 'Hyundai', model: 'Verna', segment: 'Sedan', fuel: 'Petrol/Diesel', transmission: 'Manual/CVT/DCT' },
  { make: 'Hyundai', model: 'Venue', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/DCT/IMT' },
  { make: 'Hyundai', model: 'Creta', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/CVT/DCT' },
  { make: 'Hyundai', model: 'Tucson', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'Hyundai', model: 'Alcazar', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/Automatic' },
  { make: 'Hyundai', model: 'Exter', segment: 'SUV', fuel: 'Petrol/CNG', transmission: 'Manual/AMT' },
  { make: 'Hyundai', model: 'Ioniq 5', segment: 'Electric SUV', fuel: 'Electric', transmission: 'Automatic' },

  // Tata Motors
  { make: 'Tata', model: 'Nexon', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/AMT/DCT' },
  { make: 'Tata', model: 'Punch', segment: 'SUV', fuel: 'Petrol/CNG', transmission: 'Manual/AMT' },
  { make: 'Tata', model: 'Harrier', segment: 'SUV', fuel: 'Diesel', transmission: 'Manual/Automatic' },
  { make: 'Tata', model: 'Safari', segment: 'SUV', fuel: 'Diesel', transmission: 'Manual/Automatic' },
  { make: 'Tata', model: 'Altroz', segment: 'Hatchback', fuel: 'Petrol/Diesel/CNG', transmission: 'Manual/DCT' },
  { make: 'Tata', model: 'Tiago', segment: 'Hatchback', fuel: 'Petrol/CNG', transmission: 'Manual/AMT' },
  { make: 'Tata', model: 'Tigor', segment: 'Sedan', fuel: 'Petrol/CNG', transmission: 'Manual/AMT' },
  { make: 'Tata', model: 'Nexon EV', segment: 'Electric SUV', fuel: 'Electric', transmission: 'Automatic' },
  { make: 'Tata', model: 'Tiago EV', segment: 'Electric Hatchback', fuel: 'Electric', transmission: 'Automatic' },
  { make: 'Tata', model: 'Curvv', segment: 'SUV Coupe', fuel: 'Petrol/Diesel', transmission: 'Manual/Automatic' },
  { make: 'Tata', model: 'Curvv EV', segment: 'Electric SUV', fuel: 'Electric', transmission: 'Automatic' },

  // Mahindra
  { make: 'Mahindra', model: 'Thar', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/Automatic' },
  { make: 'Mahindra', model: 'Scorpio N', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/Automatic' },
  { make: 'Mahindra', model: 'Scorpio Classic', segment: 'SUV', fuel: 'Diesel', transmission: 'Manual' },
  { make: 'Mahindra', model: 'XUV700', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/Automatic' },
  { make: 'Mahindra', model: 'XUV400 EV', segment: 'Electric SUV', fuel: 'Electric', transmission: 'Automatic' },
  { make: 'Mahindra', model: 'XUV300', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/AMT' },
  { make: 'Mahindra', model: 'Bolero', segment: 'SUV', fuel: 'Diesel', transmission: 'Manual' },
  { make: 'Mahindra', model: 'Bolero Neo', segment: 'SUV', fuel: 'Diesel', transmission: 'Manual' },
  { make: 'Mahindra', model: 'XUV3XO', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/AMT/Automatic' },
  { make: 'Mahindra', model: 'Thar Roxx', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/Automatic' },
  { make: 'Mahindra', model: 'BE 6', segment: 'Electric SUV', fuel: 'Electric', transmission: 'Automatic' },

  // Kia
  { make: 'Kia', model: 'Seltos', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/CVT/DCT' },
  { make: 'Kia', model: 'Sonet', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/DCT/AMT/IMT' },
  { make: 'Kia', model: 'Carens', segment: 'MPV', fuel: 'Petrol/Diesel', transmission: 'Manual/DCT' },
  { make: 'Kia', model: 'EV6', segment: 'Electric SUV', fuel: 'Electric', transmission: 'Automatic' },
  { make: 'Kia', model: 'Carnival', segment: 'MPV', fuel: 'Diesel', transmission: 'Automatic' },
  { make: 'Kia', model: 'EV9', segment: 'Electric SUV', fuel: 'Electric', transmission: 'Automatic' },

  // Toyota
  { make: 'Toyota', model: 'Innova Crysta', segment: 'MPV', fuel: 'Petrol/Diesel', transmission: 'Manual/Automatic' },
  { make: 'Toyota', model: 'Innova Hycross', segment: 'MPV', fuel: 'Petrol/Hybrid', transmission: 'Automatic' },
  { make: 'Toyota', model: 'Fortuner', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/Automatic' },
  { make: 'Toyota', model: 'Urban Cruiser Hyryder', segment: 'SUV', fuel: 'Petrol/Hybrid', transmission: 'Manual/Automatic' },
  { make: 'Toyota', model: 'Glanza', segment: 'Hatchback', fuel: 'Petrol/CNG', transmission: 'Manual/AMT' },
  { make: 'Toyota', model: 'Rumion', segment: 'MPV', fuel: 'Petrol/CNG', transmission: 'Manual/Automatic' },
  { make: 'Toyota', model: 'Camry', segment: 'Sedan', fuel: 'Hybrid', transmission: 'Automatic' },
  { make: 'Toyota', model: 'Vellfire', segment: 'MPV', fuel: 'Hybrid', transmission: 'Automatic' },
  { make: 'Toyota', model: 'Land Cruiser', segment: 'SUV', fuel: 'Diesel', transmission: 'Automatic' },
  { make: 'Toyota', model: 'Fortuner Legender', segment: 'SUV', fuel: 'Diesel', transmission: 'Automatic' },
  { make: 'Toyota', model: 'Taisor', segment: 'SUV', fuel: 'Petrol/CNG', transmission: 'Manual/Automatic' },

  // Honda
  { make: 'Honda', model: 'City', segment: 'Sedan', fuel: 'Petrol', transmission: 'Manual/CVT' },
  { make: 'Honda', model: 'City Hybrid', segment: 'Sedan', fuel: 'Hybrid', transmission: 'Automatic' },
  { make: 'Honda', model: 'Amaze', segment: 'Sedan', fuel: 'Petrol', transmission: 'Manual/CVT' },
  { make: 'Honda', model: 'Elevate', segment: 'SUV', fuel: 'Petrol', transmission: 'Manual/CVT' },

  // MG Motor
  { make: 'MG', model: 'Hector', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/CVT/Automatic' },
  { make: 'MG', model: 'Hector Plus', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/CVT/Automatic' },
  { make: 'MG', model: 'Astor', segment: 'SUV', fuel: 'Petrol', transmission: 'Manual/CVT/Automatic' },
  { make: 'MG', model: 'ZS EV', segment: 'Electric SUV', fuel: 'Electric', transmission: 'Automatic' },
  { make: 'MG', model: 'Comet EV', segment: 'Electric Hatchback', fuel: 'Electric', transmission: 'Automatic' },
  { make: 'MG', model: 'Gloster', segment: 'SUV', fuel: 'Diesel', transmission: 'Automatic' },
  { make: 'MG', model: 'Windsor EV', segment: 'Electric SUV', fuel: 'Electric', transmission: 'Automatic' },

  // Volkswagen
  { make: 'Volkswagen', model: 'Taigun', segment: 'SUV', fuel: 'Petrol', transmission: 'Manual/Automatic' },
  { make: 'Volkswagen', model: 'Virtus', segment: 'Sedan', fuel: 'Petrol', transmission: 'Manual/Automatic' },
  { make: 'Volkswagen', model: 'Tiguan', segment: 'SUV', fuel: 'Petrol', transmission: 'Automatic' },

  // Skoda
  { make: 'Skoda', model: 'Kushaq', segment: 'SUV', fuel: 'Petrol', transmission: 'Manual/Automatic' },
  { make: 'Skoda', model: 'Slavia', segment: 'Sedan', fuel: 'Petrol', transmission: 'Manual/Automatic' },
  { make: 'Skoda', model: 'Kodiaq', segment: 'SUV', fuel: 'Petrol', transmission: 'Automatic' },
  { make: 'Skoda', model: 'Superb', segment: 'Sedan', fuel: 'Petrol', transmission: 'Automatic' },
  { make: 'Skoda', model: 'Kylaq', segment: 'SUV', fuel: 'Petrol', transmission: 'Manual/Automatic' },

  // Renault
  { make: 'Renault', model: 'Kwid', segment: 'Hatchback', fuel: 'Petrol', transmission: 'Manual/AMT' },
  { make: 'Renault', model: 'Kiger', segment: 'SUV', fuel: 'Petrol', transmission: 'Manual/CVT/AMT' },
  { make: 'Renault', model: 'Triber', segment: 'MPV', fuel: 'Petrol', transmission: 'Manual/AMT' },

  // Nissan
  { make: 'Nissan', model: 'Magnite', segment: 'SUV', fuel: 'Petrol', transmission: 'Manual/CVT' },
  { make: 'Nissan', model: 'X-Trail', segment: 'SUV', fuel: 'Hybrid', transmission: 'Automatic' },

  // Jeep
  { make: 'Jeep', model: 'Compass', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/Automatic' },
  { make: 'Jeep', model: 'Meridian', segment: 'SUV', fuel: 'Diesel', transmission: 'Manual/Automatic' },
  { make: 'Jeep', model: 'Wrangler', segment: 'SUV', fuel: 'Petrol', transmission: 'Automatic' },
  { make: 'Jeep', model: 'Grand Cherokee', segment: 'SUV', fuel: 'Petrol', transmission: 'Automatic' },

  // BMW
  { make: 'BMW', model: '3 Series', segment: 'Sedan', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'BMW', model: '5 Series', segment: 'Sedan', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'BMW', model: 'X1', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'BMW', model: 'X3', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'BMW', model: 'X5', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'BMW', model: 'iX1', segment: 'Electric SUV', fuel: 'Electric', transmission: 'Automatic' },

  // Mercedes-Benz
  { make: 'Mercedes-Benz', model: 'A-Class Limousine', segment: 'Sedan', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'Mercedes-Benz', model: 'C-Class', segment: 'Sedan', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'Mercedes-Benz', model: 'E-Class', segment: 'Sedan', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'Mercedes-Benz', model: 'GLA', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'Mercedes-Benz', model: 'GLC', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'Mercedes-Benz', model: 'GLE', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'Mercedes-Benz', model: 'EQS', segment: 'Electric Sedan', fuel: 'Electric', transmission: 'Automatic' },

  // Audi
  { make: 'Audi', model: 'A4', segment: 'Sedan', fuel: 'Petrol', transmission: 'Automatic' },
  { make: 'Audi', model: 'A6', segment: 'Sedan', fuel: 'Petrol', transmission: 'Automatic' },
  { make: 'Audi', model: 'Q3', segment: 'SUV', fuel: 'Petrol', transmission: 'Automatic' },
  { make: 'Audi', model: 'Q5', segment: 'SUV', fuel: 'Petrol', transmission: 'Automatic' },
  { make: 'Audi', model: 'Q7', segment: 'SUV', fuel: 'Petrol', transmission: 'Automatic' },
  { make: 'Audi', model: 'e-tron', segment: 'Electric SUV', fuel: 'Electric', transmission: 'Automatic' },

  // Volvo
  { make: 'Volvo', model: 'XC40', segment: 'SUV', fuel: 'Petrol', transmission: 'Automatic' },
  { make: 'Volvo', model: 'XC60', segment: 'SUV', fuel: 'Petrol', transmission: 'Automatic' },
  { make: 'Volvo', model: 'XC90', segment: 'SUV', fuel: 'Petrol', transmission: 'Automatic' },
  { make: 'Volvo', model: 'XC40 Recharge', segment: 'Electric SUV', fuel: 'Electric', transmission: 'Automatic' },
  { make: 'Volvo', model: 'S90', segment: 'Sedan', fuel: 'Petrol', transmission: 'Automatic' },

  // Citroen
  { make: 'Citroen', model: 'C3', segment: 'Hatchback', fuel: 'Petrol', transmission: 'Manual' },
  { make: 'Citroen', model: 'C3 Aircross', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Manual/Automatic' },
  { make: 'Citroen', model: 'eC3', segment: 'Electric Hatchback', fuel: 'Electric', transmission: 'Automatic' },
  { make: 'Citroen', model: 'Basalt', segment: 'SUV Coupe', fuel: 'Petrol/Diesel', transmission: 'Manual/Automatic' },

  // Land Rover
  { make: 'Land Rover', model: 'Defender', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'Land Rover', model: 'Discovery Sport', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'Land Rover', model: 'Range Rover Evoque', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Automatic' },
  { make: 'Land Rover', model: 'Range Rover Sport', segment: 'SUV', fuel: 'Petrol/Diesel', transmission: 'Automatic' },

  // BYD
  { make: 'BYD', model: 'Atto 3', segment: 'Electric SUV', fuel: 'Electric', transmission: 'Automatic' },
  { make: 'BYD', model: 'Seal', segment: 'Electric Sedan', fuel: 'Electric', transmission: 'Automatic' },
  { make: 'BYD', model: 'eMAX 7', segment: 'Electric MPV', fuel: 'Electric', transmission: 'Automatic' },

  // Force Motors
  { make: 'Force', model: 'Gurkha', segment: 'SUV', fuel: 'Diesel', transmission: 'Manual' },

  // Isuzu
  { make: 'Isuzu', model: 'V-Cross', segment: 'Pickup', fuel: 'Diesel', transmission: 'Manual/Automatic' },
  { make: 'Isuzu', model: 'MU-X', segment: 'SUV', fuel: 'Diesel', transmission: 'Automatic' },
];

export function getAllMakes() {
  const makes = [...new Set(carsDatabase.map((c) => c.make))];
  return makes.sort((a, b) => a.localeCompare(b));
}

export function getModelsForMake(make) {
  return carsDatabase
    .filter((c) => c.make === make)
    .map((c) => ({
      model: c.model,
      segment: c.segment,
      fuel: c.fuel,
      transmission: c.transmission,
    }));
}

export function getCarInfo(make, model) {
  return carsDatabase.find((c) => c.make === make && c.model === model) || null;
}

export default carsDatabase;
