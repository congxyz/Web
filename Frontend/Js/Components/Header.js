(function () {

    currentPath = window.location.pathname;

    const items = document.querySelectorAll(".navigation a");
    const cart = JSON.parse(localStorage.getItem('cart')) || [];

    items.forEach(item => {
        item.classList.remove("active");
        const path = item.getAttribute("href");
        if (currentPath === path) {
            item.classList.add("active");
        }
    });

    const totalQty = cart.reduce((total, item) => {
        return total + (Number(item.qty) || 0);
    }, 0);

    document.querySelectorAll('#cartCount').forEach(el => {
        el.textContent = totalQty;
    });

})();