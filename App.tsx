import { useEffect, useMemo, useState } from 'react'
import { ChefHat, Search, MapPin, ShoppingBag, UserRound, ShieldCheck, Plus, ArrowRight, Clock3, Bike, Store, Leaf, X, CheckCircle2, ClipboardList, UtensilsCrossed } from 'lucide-react'
import { supabase, supabaseReady, demoChefs, demoDishes, type Chef, type Dish, type FoodOrder } from './lib'

type View = 'discover' | 'chefs' | 'orders' | 'admin' | 'cook'
const blankOrder = { customer_name:'', customer_phone:'', delivery_method:'delivery' as 'delivery'|'pickup', delivery_address:'', requested_dish:'', notes:'', quantity:1, chef_id:'' }

export default function App() {
  const [view,setView] = useState<View>('discover')
  const [chefs,setChefs] = useState<Chef[]>(demoChefs)
  const [dishes,setDishes] = useState<Dish[]>(demoDishes)
  const [orders,setOrders] = useState<FoodOrder[]>([])
  const [query,setQuery] = useState('')
  const [cuisine,setCuisine] = useState('All cuisines')
  const [selectedChef,setSelectedChef] = useState<Chef|null>(null)
  const [orderOpen,setOrderOpen] = useState(false)
  const [order,setOrder] = useState(blankOrder)
  const [notice,setNotice] = useState('')
  const [adminForm,setAdminForm] = useState({name:'',city:'Mumbai',area:'',cuisine:'Bengali',specialties:'',about:'',phone:''})
  const [dishForm,setDishForm] = useState({chef_id:'',name:'',description:'',price:'',cuisine:'Bengali'})
  const [mode,setMode] = useState<'demo'|'connected'>(supabaseReady?'connected':'demo')

  useEffect(() => {
    if (!supabase) return
    const load = async () => {
      const [{data: chefData},{data:dishData},{data:orderData}] = await Promise.all([
        supabase!.from('chefs').select('*').eq('accepting_orders',true).order('created_at',{ascending:false}),
        supabase!.from('dishes').select('*').eq('is_available',true),
        supabase!.from('orders').select('*, chefs(name)').order('created_at',{ascending:false}).limit(50)
      ])
      if (chefData) setChefs(chefData as Chef[])
      if (dishData) setDishes(dishData as Dish[])
      if (orderData) setOrders(orderData.map((o:any)=>({...o,chef_name:o.chefs?.name})) as FoodOrder[])
    }
    load()
  },[])

  const filtered = useMemo(() => chefs.filter(c =>
    (c.name+' '+c.cuisine+' '+c.area+' '+c.specialties.join(' ')).toLowerCase().includes(query.toLowerCase()) &&
    (cuisine==='All cuisines'||c.cuisine===cuisine)
  ),[chefs,query,cuisine])
  const cuisines = ['All cuisines',...Array.from(new Set(chefs.map(c=>c.cuisine)))]

  function flash(message:string) { setNotice(message); window.setTimeout(()=>setNotice(''),3600) }
  function startOrder(chef:Chef, dish?:Dish) {
    setSelectedChef(chef)
    setOrder({...blankOrder,chef_id:chef.id,requested_dish:dish?.name||''})
    setOrderOpen(true)
  }
  async function submitOrder(e:React.FormEvent) {
    e.preventDefault()
    if (!order.customer_name.trim()||!order.customer_phone.trim()||!order.requested_dish.trim()) return flash('Please complete your name, phone and dish request.')
    if (order.delivery_method==='delivery'&&!order.delivery_address.trim()) return flash('Please add a delivery address.')
    const payload = {...order, chef_id:order.chef_id||null, status:'request_received', payment_status:'not_started'}
    if (supabase) {
      const {data,error} = await supabase.from('orders').insert(payload).select().single()
      if (error) return flash('Could not save order: '+error.message)
      setOrders(prev=>[data as FoodOrder,...prev])
    } else {
      setOrders(prev=>[{...payload,id:'RR'+Date.now(),quoted_price:null,created_at:new Date().toISOString()},...prev])
    }
    setOrderOpen(false)
    setView('orders')
    flash('Request submitted. The chef can now review it.')
  }
  async function addChef(e:React.FormEvent) {
    e.preventDefault()
    const payload = {...adminForm,specialties:adminForm.specialties.split(',').map(s=>s.trim()).filter(Boolean),accepting_orders:true,photo_url:''}
    if (!payload.name.trim()||!payload.area.trim()||!payload.phone.trim()) return flash('Chef name, area and phone are required.')
    if (supabase) {
      const {data,error}=await supabase.from('chefs').insert(payload).select().single()
      if (error) return flash('Chef not saved: '+error.message)
      setChefs(prev=>[data as Chef,...prev])
    } else {
      setChefs(prev=>[{...payload,id:'chef-'+Date.now()},...prev])
    }
    setAdminForm({name:'',city:'Mumbai',area:'',cuisine:'Bengali',specialties:'',about:'',phone:''})
    flash('Home chef enrolled successfully.')
  }
  async function addDish(e:React.FormEvent) {
    e.preventDefault()
    const payload={...dishForm,price:Number(dishForm.price),description:dishForm.description||'',photo_url:'',is_available:true}
    if (!payload.chef_id||!payload.name||!payload.price) return flash('Choose a chef and enter dish name and price.')
    if (supabase) {
      const {data,error}=await supabase.from('dishes').insert(payload).select().single()
      if(error) return flash('Dish not saved: '+error.message)
      setDishes(prev=>[data as Dish,...prev])
    } else setDishes(prev=>[{...payload,id:'dish-'+Date.now()},...prev])
    setDishForm({chef_id:'',name:'',description:'',price:'',cuisine:'Bengali'})
    flash('Dish added to the menu.')
  }
  async function updateStatus(id:string,status:string) {
    if (supabase) {
      const {error}=await supabase.from('orders').update({status}).eq('id',id)
      if(error) return flash('Could not update status: '+error.message)
    }
    setOrders(prev=>prev.map(o=>o.id===id?{...o,status}:o))
    flash('Order status updated.')
  }
  const chefFor = (id:string) => chefs.find(c=>c.id===id)

  return <div className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={()=>setView('discover')}><span className="brand-mark"><Leaf size={20}/></span><span><b>RasoiRoots</b><small>Taste the roots of home</small></span></button>
      <nav>
        <button className={view==='discover'?'active':''} onClick={()=>setView('discover')}>Discover</button>
        <button className={view==='chefs'?'active':''} onClick={()=>setView('chefs')}>Home chefs</button>
        <button className={view==='orders'?'active':''} onClick={()=>setView('orders')}>My orders <span className="count">{orders.length}</span></button>
      </nav>
      <button className="admin-link" onClick={()=>setView('admin')}><ShieldCheck size={16}/> Admin</button>
    </header>

    <main>
      <div className="mode-line"><span className={mode==='connected'?'dot green':'dot'}></span>{mode==='connected'?'Supabase configured · database mode':'Demo mode · sample chefs and local-only orders'}<span className="mode-help">Payments and delivery are currently simulated/manual.</span></div>
      {view==='discover' && <>
        <section className="hero">
          <div className="hero-copy"><span className="eyebrow">FOOD THAT FEELS LIKE HOME</span><h1>Some cravings<br/><em>come from your roots.</em></h1><p>Find home chefs who share your regional roots and know how to make the food you've been missing.</p><button className="primary" onClick={()=>setView('chefs')}>Explore home chefs <ArrowRight size={17}/></button></div>
          <div className="hero-art"><div className="hero-badge"><span>Made with</span><b>home & heritage</b></div><div className="food-plate">🥘</div><div className="floating-note">Your hometown,<br/>one bite away.</div></div>
        </section>
        <section className="section-head"><div><span className="eyebrow">DISCOVER YOUR TASTE</span><h2>What are you craving?</h2><p>Search a dish, cuisine or neighbourhood.</p></div></section>
        <div className="search-row"><div className="searchbox"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try bhapa pitha, Bengali, Powai..."/></div><select value={cuisine} onChange={e=>setCuisine(e.target.value)}>{cuisines.map(c=><option key={c}>{c}</option>)}</select></div>
        <div className="section-head compact"><div><h2>Meet our home chefs</h2><p>{filtered.length} chefs available in this demo marketplace</p></div><button className="text-button" onClick={()=>setView('chefs')}>View all <ArrowRight size={15}/></button></div>
        <ChefGrid chefs={filtered.slice(0,3)} dishes={dishes} onOrder={startOrder}/>
        <section className="custom-banner"><div><span className="eyebrow">CAN'T FIND YOUR DISH?</span><h2>Not on the menu? Ask for it.</h2><p>Tell us exactly what you're craving. We'll route your request to a relevant home chef.</p></div><button className="light-button" onClick={()=>{setSelectedChef(null);setOrder(blankOrder);setOrderOpen(true)}}>Request a dish <ArrowRight size={16}/></button></section>
      </>}
      {view==='chefs' && <><div className="page-title"><span className="eyebrow">THE PEOPLE BEHIND THE FOOD</span><h1>Meet your home chefs</h1><p>Explore cooks by regional cuisine and neighbourhood.</p></div><div className="search-row"><div className="searchbox"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search chefs, dishes or areas"/></div><select value={cuisine} onChange={e=>setCuisine(e.target.value)}>{cuisines.map(c=><option key={c}>{c}</option>)}</select></div><ChefGrid chefs={filtered} dishes={dishes} onOrder={startOrder}/></>}
      {view==='orders' && <><div className="page-title"><span className="eyebrow">YOUR FOOD JOURNEY</span><h1>Orders & requests</h1><p>Follow your request from chef confirmation to delivery.</p></div>{orders.length===0?<div className="empty"><ShoppingBag size={32}/><h3>No orders yet</h3><p>Your food requests will appear here.</p><button className="primary" onClick={()=>setView('discover')}>Explore chefs</button></div>:<div className="orders-list">{orders.map(o=><OrderCard key={o.id} order={o} chef={o.chef_id?chefFor(o.chef_id):undefined}/>)}</div>}</>}
      {view==='admin' && <><div className="page-title"><span className="eyebrow">MARKETPLACE CONTROL CENTRE</span><h1>Admin dashboard</h1><p>Enrol your first home chefs and manage the marketplace.</p></div><div className="stats"><div><span>Home chefs</span><b>{chefs.length}</b></div><div><span>Food listings</span><b>{dishes.length}</b></div><div><span>Orders & requests</span><b>{orders.length}</b></div></div><div className="admin-grid"><form className="panel form-panel" onSubmit={addChef}><div className="panel-title"><div className="icon-tile"><ChefHat/></div><div><h2>Enrol a home chef</h2><p>Add a cook to RasoiRoots</p></div></div><label>Chef's name<input required value={adminForm.name} onChange={e=>setAdminForm({...adminForm,name:e.target.value})} placeholder="e.g. Madhumita Sen"/></label><div className="two"><label>City<input value={adminForm.city} onChange={e=>setAdminForm({...adminForm,city:e.target.value})}/></label><label>Neighbourhood<input required value={adminForm.area} onChange={e=>setAdminForm({...adminForm,area:e.target.value})} placeholder="e.g. Powai"/></label></div><div className="two"><label>Regional cuisine<select value={adminForm.cuisine} onChange={e=>setAdminForm({...adminForm,cuisine:e.target.value})}>{['Bengali','Tamil','Punjabi','Gujarati','Malayali','Marathi','Assamese','Odia','Other'].map(x=><option>{x}</option>)}</select></label><label>Phone number<input required value={adminForm.phone} onChange={e=>setAdminForm({...adminForm,phone:e.target.value})} placeholder="Contact number"/></label></div><label>Specialities <small>Comma-separated</small><input value={adminForm.specialties} onChange={e=>setAdminForm({...adminForm,specialties:e.target.value})} placeholder="Bhapa pitha, shukto, patisapta"/></label><label>About the chef<textarea value={adminForm.about} onChange={e=>setAdminForm({...adminForm,about:e.target.value})} placeholder="Tell customers about her cooking..."/></label><button className="primary full"><Plus size={17}/> Save home chef</button></form>
        <div className="right-stack"><form className="panel form-panel" onSubmit={addDish}><div className="panel-title"><div className="icon-tile"><UtensilsCrossed/></div><div><h2>Add a dish</h2><p>Create a chef's menu listing</p></div></div><label>Home chef<select required value={dishForm.chef_id} onChange={e=>setDishForm({...dishForm,chef_id:e.target.value})}><option value="">Choose chef</option>{chefs.map(c=><option value={c.id}>{c.name} · {c.cuisine}</option>)}</select></label><label>Dish name<input required value={dishForm.name} onChange={e=>setDishForm({...dishForm,name:e.target.value})} placeholder="Dish name"/></label><label>Description<textarea value={dishForm.description} onChange={e=>setDishForm({...dishForm,description:e.target.value})} placeholder="What makes it special?"/></label><label>Price (₹)<input required type="number" min="1" value={dishForm.price} onChange={e=>setDishForm({...dishForm,price:e.target.value})} placeholder="150"/></label><button className="primary full">Add to menu <Plus size={16}/></button></form><div className="panel tip"><b>Getting started</b><p>Start with 3–5 trusted home chefs in one neighbourhood. Verify identity, food-safety readiness, kitchen practices and availability before publishing profiles.</p><span className="tag">Founder checklist</span></div></div></div><div className="panel table-panel"><div className="panel-title"><div><h2>Enrolled home chefs</h2><p>Chefs currently listed on RasoiRoots</p></div></div>{chefs.map(c=><div className="chef-row" key={c.id}><div className="avatar">{c.name.split(' ').map(x=>x[0]).join('').slice(0,2)}</div><div className="grow"><b>{c.name}</b><small>{c.cuisine} · {c.area}, {c.city}</small></div><span className="tag">Active</span></div>)}</div></>}
      {view==='cook' && <><div className="page-title"><span className="eyebrow">HOME CHEF WORKSPACE</span><h1>Incoming requests</h1><p>Review requests assigned to your chef profile.</p></div>{orders.length===0?<div className="empty"><ClipboardList size={32}/><h3>No requests yet</h3></div>:orders.map(o=><div className="panel request-row" key={o.id}><div className="grow"><b>{o.requested_dish}</b><small>{o.customer_name} · {o.quantity} serving(s) · {o.delivery_method}</small></div><select value={o.status} onChange={e=>updateStatus(o.id,e.target.value)}><option value="request_received">Request received</option><option value="accepted">Accepted</option><option value="preparing">Preparing</option><option value="ready_for_pickup">Ready for pickup</option><option value="picked_up">Picked up</option><option value="delivered">Delivered</option><option value="declined">Declined</option></select></div>)}</>}
    </main>
    <footer><div className="footer-brand"><Leaf size={17}/> RasoiRoots</div><span>Regional food. Real people. A taste of home.</span><button onClick={()=>setView('cook')}>Chef workspace</button></footer>

    {orderOpen && <div className="modal-backdrop" onClick={()=>setOrderOpen(false)}><form className="modal" onClick={e=>e.stopPropagation()} onSubmit={submitOrder}><button type="button" className="close" onClick={()=>setOrderOpen(false)}><X/></button><span className="eyebrow">A CRAVING FROM HOME</span><h2>{selectedChef?'Request food from '+selectedChef.name:'Make a custom food request'}</h2><p>Share what you would love to eat. The chef can confirm availability and quote a price.</p><label>Your name<input required value={order.customer_name} onChange={e=>setOrder({...order,customer_name:e.target.value})} placeholder="Your name"/></label><label>Phone number<input required value={order.customer_phone} onChange={e=>setOrder({...order,customer_phone:e.target.value})} placeholder="Contact number"/></label><label>Dish you want<input required value={order.requested_dish} onChange={e=>setOrder({...order,requested_dish:e.target.value})} placeholder="e.g. Bhapa pitha, specific variety"/></label>{!selectedChef&&<label>Preferred cuisine<select value={order.chef_id} onChange={e=>setOrder({...order,chef_id:e.target.value})}><option value="">Let RasoiRoots find a matching chef</option>{chefs.map(c=><option value={c.id}>{c.cuisine} · {c.name} ({c.area})</option>)}</select></label>}<div className="two"><label>Quantity<input type="number" min="1" max="50" value={order.quantity} onChange={e=>setOrder({...order,quantity:Number(e.target.value)})}/></label><label>Fulfilment<select value={order.delivery_method} onChange={e=>setOrder({...order,delivery_method:e.target.value as 'delivery'|'pickup'})}><option value="delivery">Home delivery</option><option value="pickup">I'll pick it up</option></select></label></div>{order.delivery_method==='delivery'&&<label>Delivery address<textarea required value={order.delivery_address} onChange={e=>setOrder({...order,delivery_address:e.target.value})} placeholder="Building, street, area, city"/></label>}<label>Preferences / instructions<textarea value={order.notes} onChange={e=>setOrder({...order,notes:e.target.value})} placeholder="Ingredients to avoid, spice preference, desired date..."/></label><button className="primary full">Submit food request <ArrowRight size={17}/></button><small className="form-note">No payment is collected in this prototype. The chef must confirm price and availability first.</small></form></div>}
    {notice&&<div className="toast"><CheckCircle2 size={18}/>{notice}</div>}
  </div>
}

function ChefGrid({chefs,dishes,onOrder}:{chefs:Chef[],dishes:Dish[],onOrder:(c:Chef,d?:Dish)=>void}) {
  if(!chefs.length) return <div className="empty"><ChefHat size={32}/><h3>No matching chefs yet</h3><p>Try another cuisine or neighbourhood, or submit a custom request.</p></div>
  return <div className="chef-grid">{chefs.map((c,i)=>{const items=dishes.filter(d=>d.chef_id===c.id);return <article className="chef-card" key={c.id}><div className={'chef-photo photo-'+(i%3)}><span className="cuisine-pill">{c.cuisine}</span><span className="food-emoji">{['🍲','🥟','🍛'][i%3]}</span></div><div className="chef-content"><div className="chef-name"><div><h3>{c.name}</h3><span><MapPin size={13}/> {c.area}, {c.city}</span></div><span className="verified"><CheckCircle2 size={14}/> Listed</span></div><p>{c.about}</p><div className="specialties">{c.specialties.slice(0,3).map(s=><span key={s}>{s}</span>)}</div>{items.slice(0,2).map(d=><div className="dish-line" key={d.id}><span>{d.name}</span><b>₹{d.price}</b><button onClick={()=>onOrder(c,d)}>Order</button></div>)}<button className="outline full" onClick={()=>onOrder(c)}>Request from this chef <ArrowRight size={15}/></button></div></article>})}</div>
}
function OrderCard({order,chef}:{order:FoodOrder,chef?:Chef}) {
 const steps=['request_received','accepted','preparing','ready_for_pickup','picked_up','delivered']
 const labels=['Request sent','Chef accepted','Preparing','Ready for pickup','Picked up','Delivered']
 const current=steps.indexOf(order.status)
 return <div className="panel order-card"><div className="order-top"><div><span className="eyebrow">ORDER {order.id.slice(-8).toUpperCase()}</span><h3>{order.requested_dish}</h3><small>{chef?.name||'Finding a matching chef'} · {order.quantity} serving(s)</small></div><span className="status-pill">{order.status.replaceAll('_',' ')}</span></div><div className="order-progress">{labels.map((l,i)=><div className={i<=current?'done':''} key={l}><span>{i<current?'✓':i+1}</span><small>{l}</small></div>)}</div><div className="order-bottom"><span><Bike size={15}/> {order.delivery_method==='pickup'?'Customer pickup':'Delivery requested'}</span><span><Clock3 size={15}/> {new Date(order.created_at).toLocaleString()}</span></div><div className="payment-note">Payment: {order.payment_status==='paid'?'Paid':'Not collected in prototype'}</div></div>
}
