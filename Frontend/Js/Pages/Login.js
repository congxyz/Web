// CTT Login interactions
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) window.lucide.createIcons();

  const form = document.getElementById('login-form');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const emailError = document.getElementById('email-error');
  const passwordError = document.getElementById('password-error');
  const formMessage = document.getElementById('form-message');
  const togglePassword = document.querySelector('.toggle-password');

  // Show / hide password
  togglePassword.addEventListener('click', () => {
    const isHidden = password.type === 'password';
    password.type = isHidden ? 'text' : 'password';
    togglePassword.setAttribute('aria-label', isHidden ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
    togglePassword.setAttribute('aria-pressed', String(isHidden));
    togglePassword.innerHTML = `<i data-lucide="${isHidden ? 'eye-off' : 'eye'}"></i>`;
    if (window.lucide) window.lucide.createIcons();
  });

  function clearErrors() {
    emailError.textContent = '';
    passwordError.textContent = '';
    email.classList.remove('invalid');
    password.classList.remove('invalid');
    formMessage.textContent = '';
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearErrors();

    let valid = true;
    const emailValue = email.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailValue) {
      emailError.textContent = 'Vui lòng nhập email.';
      email.classList.add('invalid');
      valid = false;
    } else if (!emailPattern.test(emailValue)) {
      emailError.textContent = 'Email không đúng định dạng.';
      email.classList.add('invalid');
      valid = false;
    }

    if (!password.value) {
      passwordError.textContent = 'Vui lòng nhập mật khẩu.';
      password.classList.add('invalid');
      valid = false;
    } else if (password.value.length < 6) {
      passwordError.textContent = 'Mật khẩu phải có ít nhất 6 ký tự.';
      password.classList.add('invalid');
      valid = false;
    }

    if (!valid) return;

    // Demo only: connect this part to your Node.js / Java backend login API.
    formMessage.textContent = 'Thông tin hợp lệ. Hãy kết nối API backend để xác thực tài khoản.';
  });

  document.querySelectorAll('[data-provider]').forEach((button) => {
    button.addEventListener('click', () => {
      formMessage.style.color = '#64748B';
      formMessage.textContent = `Đăng nhập bằng ${button.dataset.provider} cần được cấu hình OAuth.`;
    });
  });

  document.getElementById('forgot-link').addEventListener('click', (event) => {
    event.preventDefault();
    formMessage.style.color = '#64748B';
    formMessage.textContent = 'Chức năng khôi phục mật khẩu sẽ được bổ sung sau.';
  });

  [email, password].forEach((input) => {
    input.addEventListener('input', () => {
      input.classList.remove('invalid');
      if (input === email) emailError.textContent = '';
      if (input === password) passwordError.textContent = '';
      formMessage.textContent = '';
      formMessage.style.color = '';
    });
  });
});
