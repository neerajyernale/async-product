const cl = console.log;
const titleControl = document.getElementById("title");
const priceControl = document.getElementById("price");
const categoryControl = document.getElementById("category");
const descriptionControl = document.getElementById("description");
const imageControl = document.getElementById("image");
const form = document.getElementById("productForm");
const productContainer = document.getElementById("productContainer");
const addBtn = document.getElementById("addBtn");
const updateBtn = document.getElementById("updateBtn");
const spinner = document.getElementById("spinner");

let baseUrl = "https://fakestoreapi.com";
let postUrl = `${baseUrl}/products`;
function snackbar(msg, icon) {
  Swal.fire({
    title: msg,
    icon: icon,
    timer: 3000,
  });
}

let productArr = [];

async function fetchCard() {
  spinner.classList.remove("d-none");
  try {
    let res = await fetch(postUrl);
    let data = await res.json();
    cl(data);
    productArr = data;
    onRead(productArr);
  } catch (err) {
    snackbar(err, "error");
  } finally {
    spinner.classList.add("d-none");
  }
}
fetchCard();
function onRead(arr) {
  let result = "";
  arr.forEach((pro) => {
    result += `
        <div class="col-md-4 mt-4" id="${pro.id}"  >
        <div class='card shadow h-100'>
        <div class="text-center p-3">
        <div class='card-header'>
        <img src="${pro.image}" class="img-fluid" alt="${pro.title}"> 
        </div>
        </div>
        <div class="card-body d-flex flex-column">
        <h1>${pro.title}</h1>
        <div class="mb-2">
        <p class="text-muted small flex-grow-1">${pro.description}</p>
        </div>
        <div class="mb-2">
        <span class="badge badge-info">${pro.category}</span>
        </div>
        <h2 class="text-primary font-weight-bold mb-3">$${pro.price}</h2>
        </div>
        <div class="card-footer bg-light d-flex justify-content-between">
         <button  
               class="btn btn-outline-primary btn-sm"
                onclick="onEdit(this)">
                Edit
                 </button>
         <button
                class="btn btn-outline-danger btn-sm"
                onclick="onremove(this)">
                Delete
                </button>
        
        </div>
        </div>
        </div>
        `;
  });
  productContainer.innerHTML = result;
}

async function onCreate(e) {
  e.preventDefault();

  let newObj = {
    title: titleControl.value,
    price: priceControl.value,
    category: categoryControl.value,
    description: descriptionControl.value,
    image: imageControl.value,
  };

  try {
    spinner.classList.remove("d-none");
    let res = await fetch(postUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newObj),
    });
    if (!res.ok) {
      throw new Error("Failed to create product");
    }
    let data = await res.json();
    createSingleCard(data);
    form.reset();
    snackbar("Product Added Successfully", "success");
  } catch (err) {
    console.error(err);
    snackbar(err.message, "error");
  } finally {
    spinner.classList.add("d-none");
  }
}

function createSingleCard(product) {
  let div = document.createElement("div");
  div.className = "col-md-4 mt-3 mb-3";
  div.id = product.id;
  div.innerHTML = `
        <div class='card shadow h-100'>
        <div class="text-center p-3">
        <div class='card-header'>
        <img src="${product.image}" class="img-fluid" alt="${product.title}"> 
        </div>
        </div>
        <div class="card-body d-flex flex-column">
        <h1>${product.title}</h1>
        <div class="mb-2">
        <p class="text-muted small flex-grow-1">${product.description}</p>
        </div>
        <div class="mb-2">
        <span class="badge badge-info">${product.category}</span>
        </div>
        <h2 class="text-primary font-weight-bold mb-3">$${product.price}</h2>
        </div>
        <div class="card-footer bg-light d-flex justify-content-between">
         <button  
               class="btn btn-outline-primary btn-sm"
                onclick="onEdit(this)">
                Edit
                 </button>
         <button
                class="btn btn-outline-danger btn-sm"
                onclick="onremove(this)">
                Delete
                </button>
        
        </div>
        </div>
    `;

  productContainer.prepend(div);
}
form.addEventListener("submit", onCreate);

async function onEdit(ele) {
  spinner.classList.remove("d-none");
  let editId = ele.closest(".col-md-4").id;
  localStorage.setItem("editId", editId);
  let editUrl = `${baseUrl}/products/${editId}`;
  try {
    let res = await fetch(editUrl);
    let data = await res.json();
    titleControl.value = data.title;
    priceControl.value = data.price;
    descriptionControl.value = data.description;
    imageControl.value = data.image;
    categoryControl.value = data.category;
    addBtn.classList.add("d-none");
    updateBtn.classList.remove("d-none");
    form.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  } catch (err) {
    snackbar(err, "error");
  } finally {
    spinner.classList.add("d-none");
  }
}

async function onUpdate() {
  let updateId = localStorage.getItem("editId");
  let updateObj = {
    title: titleControl.value,
    price: priceControl.value,
    category: categoryControl.value,
    description: descriptionControl.value,
    image: imageControl.value,
  };
  let updateUrl = `${baseUrl}/products/${updateId}`;
  try {
    spinner.classList.remove("d-none");
    let res = await fetch(updateUrl, {
      method: "PATCH",
      body: JSON.stringify(updateObj),
      headers: { "Content-Type": "application/json" },
    });
    let data = await res.json();
    let card = document.getElementById(updateId);
    card.querySelector(".card-header img").src = data.image;
    card.querySelector(".card-body h1").textContent = data.title;
    card.querySelector(".card-body p ").textContent = data.description;
    card.querySelector(".card-body span").textContent = data.category;
    card.querySelector(".card-body h2").textContent = `$${data.price}`;
    addBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");
    form.reset();
    card.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  } catch (err) {
    snackbar(err, "error");
  } finally {
    spinner.classList.add("d-none");
  }
}
updateBtn.addEventListener("click", onUpdate);

async function onremove(ele) {
  const removeId = ele.closest(".col-md-4").id;
  const removeUrl = `${baseUrl}/posts/${removeId}`;

  const result = await Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes Delete It",
  });

  if (result.isConfirmed) {
    try {
      spinner.classList.remove("d-none");

      const res = await fetch(removeUrl, { method: "DELETE" });

      document.getElementById(removeId).remove();
      snackbar("Post deleted successfully", "success");
    } catch (err) {
      snackbar(err, "error");
    } finally {
      spinner.classList.add("d-none");
    }
  }
}
