
   
const btn = document.querySelector("#btn");
const notif = document.querySelector("#notification");

btn.addEventListener("click", () => {
  notif.style.display = "block";
  setTimeout(() => {
    notif.style.display = "none";
     }, 1000);
});

  
    