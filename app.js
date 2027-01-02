
const WHATSAPP_NUMBER = ""; // Owner's WhatsApp number: 91XXXXXXXXXX

const STALL_LAT = 27.0721910;
const STALL_LON = 82.6507460;
const ROUTING_URL = "https://router.project-osrm.org/route/v1/driving/";

const menu = [
  {id:"chowmein",name:"Chowmein (Full Plate)",price:25,emoji:"🍜",description:"Freshly prepared chowmein."},
  {id:"burger",name:"Burger",price:25,emoji:"🍔",description:"Delicious veg burger."},
  {id:"manchurian",name:"Manchurian",price:25,emoji:"🥡",description:"Tasty Manchurian."},
  {id:"fried-rice",name:"Fried Rice",price:25,emoji:"🍚",description:"Fresh fried rice."},
  {id:"paneer-pakoda-full",name:"Paneer Pakoda (Full)",price:150,emoji:"🧀",description:"Full plate."},
  {id:"paneer-pakoda-half",name:"Paneer Pakoda (Half)",price:80,emoji:"🧀",description:"Half plate."},
  {id:"paneer-chilli-full",name:"Paneer Chilli (Full)",price:150,emoji:"🌶️",description:"Full plate."},
  {id:"paneer-chilli-half",name:"Paneer Chilli (Half)",price:80,emoji:"🌶️",description:"Half plate."},
  {id:"paneer-chowmein-full",name:"Paneer Chowmein (Full)",price:45,emoji:"🍜",description:"Full plate."},
  {id:"paneer-chowmein-half",name:"Paneer Chowmein (Half)",price:25,emoji:"🍜",description:"Half plate."},
  {id:"paneer-rice-full",name:"Paneer Rice (Full)",price:45,emoji:"🍚",description:"Full plate."},
  {id:"paneer-rice-half",name:"Paneer Rice (Half)",price:25,emoji:"🍚",description:"Half plate."},
  {id:"paneer-burger",name:"Paneer Burger",price:60,emoji:"🍔",description:"Paneer burger."},
  {id:"finger-chips",name:"Finger Chips",price:25,emoji:"🍟",description:"Crispy finger chips."}
];

const cart = new Map();
const money = value => "₹" + Number(value).toFixed(2).replace(/\.00$/,"");

function renderMenu(){
  document.querySelector("#menu-grid").innerHTML = menu.map(item => `
    <article class="food-card">
      <div class="food-emoji">${item.emoji}</div>
      <h3>${item.name}</h3>
      <p>${item.description}</p>
      <div class="food-bottom">
        <span class="price">${money(item.price)}</span>
        <button class="add-button" type="button" data-add="${item.id}">Add +</button>
      </div>
    </article>
  `).join("");
}

function renderCart(){
  const items = [...cart.entries()];
  const count = items.reduce((sum,[,qty])=>sum+qty,0);
  const total = items.reduce((sum,[id,qty])=>
    sum+menu.find(item=>item.id===id).price*qty,0);

  document.querySelector("#cart-count").textContent = count;
  document.querySelector("#cart-total").textContent = money(total);

  document.querySelector("#cart-items").innerHTML = items.length
    ? items.map(([id,qty])=>{
        const item = menu.find(entry=>entry.id===id);
        return `
          <div class="cart-item">
            <div>
              <strong>${item.name}</strong>
              <small>${money(item.price)} each</small>
            </div>
            <div class="quantity">
              <button type="button" data-change="${id}" data-delta="-1">−</button>
              <strong>${qty}</strong>
              <button type="button" data-change="${id}" data-delta="1">+</button>
            </div>
          </div>`;
      }).join("")
    : '<p class="empty-cart">Your cart is empty. Add something tasty!</p>';
}

document.addEventListener("click",event=>{
  const add = event.target.closest("[data-add]");
  const change = event.target.closest("[data-change]");

  if(add){
    const id = add.dataset.add;
    cart.set(id,(cart.get(id)||0)+1);
    renderCart();
  }

  if(change){
    const id = change.dataset.change;
    const next = (cart.get(id)||0)+Number(change.dataset.delta);
    if(next<=0) cart.delete(id);
    else cart.set(id,next);
    renderCart();
  }
});

async function calculateRoadDistance(){
  const status = document.querySelector("#distance-status");
  const distanceInput = document.querySelector("#delivery-distance");
  const button = document.querySelector("#location-button");

  if(!navigator.geolocation){
    status.textContent = "Location is not supported by this browser.";
    return;
  }

  button.disabled = true;
  status.textContent = "Calculating road distance...";
  distanceInput.value = "";

  navigator.geolocation.getCurrentPosition(async position=>{
    try{
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      const url = ROUTING_URL+STALL_LON+","+STALL_LAT+";"+lon+","+lat+"?overview=false";

      const response = await fetch(url);
      if(!response.ok) throw new Error("Routing service unavailable");

      const result = await response.json();
      if(result.code!=="Ok" || !result.routes?.length)
        throw new Error("No route found");

      const km = result.routes[0].distance/1000;
      distanceInput.value = String(km);
      status.textContent = "Estimated road distance: "+km.toFixed(2)+" km.";
    }catch(error){
      status.textContent = "Could not calculate distance. Please contact the stall.";
    }finally{
      button.disabled = false;
    }
  },()=>{
    status.textContent = "Please allow location access.";
    button.disabled = false;
  },{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
}

document.querySelector("#location-button")
  .addEventListener("click",calculateRoadDistance);

document.querySelector("#order-form").addEventListener("submit",event=>{
  event.preventDefault();

  const message = document.querySelector("#form-message");

  if(!cart.size){
    message.textContent = "Please add items to your cart.";
    return;
  }

  if(!/^\d{10,15}$/.test(WHATSAPP_NUMBER)){
    message.textContent = "Restaurant WhatsApp number is not configured yet.";
    return;
  }

  const data = new FormData(event.currentTarget);
  const distance = Number(data.get("distance"));

  const subtotal = [...cart.entries()].reduce((sum,[id,qty])=>
    sum+menu.find(item=>item.id===id).price*qty,0);

  if(subtotal<100){
    message.textContent = "Minimum delivery order is ₹100.";
    return;
  }

  if(data.get("distance")==="" || !Number.isFinite(distance) || distance<0){
    message.textContent = "Please calculate your road distance.";
    return;
  }

  const deliveryCharge =
    (distance<=1 || (subtotal>=400 && distance<=7))
      ? 0
      : distance*10+(distance>7?30:0);

  const roundedCharge = Math.round(deliveryCharge*100)/100;
  const grandTotal = subtotal+roundedCharge;

  const lines = [...cart.entries()].map(([id,qty])=>{
    const item = menu.find(entry=>entry.id===id);
    return qty+" x "+item.name+" — "+money(item.price*qty);
  });

  const orderText = [
    "Hello Quick Bite! I want to place an order.",
    "",
    ...lines,
    "",
    "Food subtotal: "+money(subtotal),
    "Estimated road distance: "+distance.toFixed(2)+" km",
    "Delivery charge: "+money(roundedCharge),
    "Total: "+money(grandTotal),
    "",
    "Name: "+data.get("name"),
    "Customer phone: "+data.get("phone"),
    "Address: "+data.get("address"),
    "Instructions: "+(data.get("note")||"None"),
    "",
    "Please confirm the order and delivery charges."
  ].join("\n");

  window.open(
    "https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent(orderText),
    "_blank"
  );
});

renderMenu();
renderCart();
