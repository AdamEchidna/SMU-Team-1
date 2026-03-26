// Dropdown menu toggle
function toggleMenu() {
    const menu = document.getElementById('dropdownMenu');
    menu.classList.toggle('open');
}

// Close dropdown when clicking outside
document.addEventListener('click', function(e) {
    const menu = document.getElementById('dropdownMenu');
    const toggle = document.querySelector('.menu-toggle');
    if (menu && toggle && !toggle.contains(e.target) && !menu.contains(e.target)) {
        menu.classList.remove('open');
    }
});
