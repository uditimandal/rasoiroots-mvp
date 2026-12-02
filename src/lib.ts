import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabaseReady = Boolean(url && anon)
export const supabase = supabaseReady ? createClient(url!, anon!) : null

export type Chef = {
  id: string
  name: string
  city: string
  area: string
  cuisine: string
  specialties: string[]
  about: string
  phone: string
  photo_url: string
  accepting_orders: boolean
}
export type Dish = {
  id: string
  chef_id: string
  name: string
  description: string
  price: number
  photo_url: string
  cuisine: string
}
export type FoodOrder = {
  id: string
  customer_name: string
  customer_phone: string
  delivery_method: 'delivery' | 'pickup'
  delivery_address: string
  requested_dish: string
  notes: string
  quantity: number
  quoted_price: number | null
  status: string
  payment_status: string
  chef_id: string | null
  chef_name?: string
  created_at: string
}

export const demoChefs: Chef[] = [
  { id:'demo-chef-1', name:'Madhumita Sen', city:'Mumbai', area:'Powai', cuisine:'Bengali', specialties:['Bhapa pitha','Shukto','Kosha mangsho'], about:'Traditional Bengali home-style cooking, with recipes learned across generations.', phone:'', photo_url:'', accepting_orders:true },
  { id:'demo-chef-2', name:'Ananya Dutta', city:'Mumbai', area:'Andheri West', cuisine:'Bengali', specialties:['East Bengali fish curry','Patisapta','Chitol muitha'], about:'Specialises in East Bengali dishes and seasonal sweets.', phone:'', photo_url:'', accepting_orders:true },
  { id:'demo-chef-3', name:'Meera Iyer', city:'Mumbai', area:'Goregaon', cuisine:'Tamil', specialties:['Kuzhi paniyaram','Lemon rice','Kootu'], about:'Homemade Tamil meals and regional favourites.', phone:'', photo_url:'', accepting_orders:true },
]
export const demoDishes: Dish[] = [
  { id:'dish-1', chef_id:'demo-chef-1', name:'Bhapa pitha', description:'Steamed rice cakes with a traditional jaggery-coconut filling.', price:120, photo_url:'', cuisine:'Bengali' },
  { id:'dish-2', chef_id:'demo-chef-1', name:'Shukto', description:'A classic Bengali mixed-vegetable preparation.', price:160, photo_url:'', cuisine:'Bengali' },
  { id:'dish-3', chef_id:'demo-chef-2', name:'Patisapta', description:'Delicate crepes with a coconut and jaggery filling.', price:150, photo_url:'', cuisine:'Bengali' },
  { id:'dish-4', chef_id:'demo-chef-3', name:'Kuzhi paniyaram', description:'Crisp-edged savoury rice and lentil dumplings.', price:100, photo_url:'', cuisine:'Tamil' },
]
