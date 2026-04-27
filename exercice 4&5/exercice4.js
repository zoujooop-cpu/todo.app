const input = document.getElementById("input");
const btn = document.getElementById("btn");
const list = document.getElementById("list");
const themeBtn = document.getElementById("themeBtn");

console.log(input, btn, list);
btn.addEventListener("click", function () {
    let liste = document.createElement("li");
    liste.textContent = input.value;
    if (input.value === '') return alert("Veuillez entrer un texte");
    list.appendChild(liste);
    input.value = "";
});
input.addEventListener('keydown', function(event) {
  if (event.key === 'Enter') {
    btn.click();
  }
});

themeBtn.addEventListener("click", function () {
    document.body.classList.toggle("dark");
});
