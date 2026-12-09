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
    initAccountDropdown();
})();


function initAccountDropdown() {
    const trigger = document.getElementById('accountTrigger');
    const dropdown = document.getElementById('accountDropdown');

    if (!trigger || !dropdown) return;

    // Tránh đăng ký sự kiện nhiều lần
    if (trigger.dataset.initialized === 'true') return;
    trigger.dataset.initialized = 'true';

    // Mở / đóng dropdown
    trigger.addEventListener('click', (event) => {
        event.stopPropagation();

        const isOpen =
            trigger.getAttribute('aria-expanded') === 'true';

        dropdown.hidden = isOpen;

        trigger.setAttribute(
            'aria-expanded',
            String(!isOpen)
        );
    });

    // Đóng khi nhấn bên ngoài
    document.addEventListener('click', (event) => {
        if (
            !dropdown.contains(event.target) &&
            !trigger.contains(event.target)
        ) {
            dropdown.hidden = true;
            trigger.setAttribute('aria-expanded', 'false');
        }
    });

    // Đóng khi nhấn Escape
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            dropdown.hidden = true;
            trigger.setAttribute('aria-expanded', 'false');
        }
    });
}
