import { counties } from './counties'
import { sampleFarmers } from './demoData'

const categories = ['Seeds', 'Fertilizer', 'Tools', 'Livestock Feed', 'Irrigation', 'Organic Inputs']

const productNames = {
  Seeds: ['Hybrid Maize Seed', 'Drought Tolerant Bean Seed', 'Sorghum Starter Pack'],
  Fertilizer: ['NPK Blend 50kg', 'Organic Compost Booster', 'Top Dressing Mix'],
  Tools: ['Hand Hoe Pro', 'Solar Drying Sheet', 'Portable Moisture Meter'],
  'Livestock Feed': ['Dairy Meal 70kg', 'Layer Mash 50kg', 'Mineral Lick Block'],
  Irrigation: ['Drip Tape Kit', 'Water Pump Mini', 'Storage Tank Liner'],
  'Organic Inputs': ['Neem Bio-Pesticide', 'Bio-Fungicide Pack', 'Soil Activator Tea'],
}

export const initialProducts = counties.map((county, index) => {
  const category = categories[index % categories.length]
  const countyProductPool = productNames[category]
  const name = countyProductPool[index % countyProductPool.length]
  const basePrice = 600 + (index % 8) * 150
  const owner = sampleFarmers[index % sampleFarmers.length]

  return {
    id: `prd-${index + 1}`,
    name,
    county,
    category,
    price: basePrice,
    quantity: 10 + (index % 8) * 3,
    unit: category === 'Livestock Feed' || category === 'Fertilizer' ? 'bag' : 'pack',
    seller: owner.name,
    ownerEmail: owner.email,
    stock: 10 + (index % 12) * 4,
    description: `Quality ${category.toLowerCase()} for farmers in ${county}. Delivery support available within county.`,
    featured: index % 5 === 0,
    location: county,
    photoUrl: '',
  }
})

export const categoriesList = categories
