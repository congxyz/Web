// CTT - Xử lý đăng ký tài khoản kết nối Backend API (Bcrypt + JWT)
import { register } from '../../Service/UserService.js';

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) window.lucide.createIcons();

  const form = document.getElementById('register-form');
  const fields = {
    firstName: document.getElementById('first-name'),
    lastName: document.getElementById('last-name'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    password: document.getElementById('password'),
    confirmPassword: document.getElementById('confirm-password')
  };
  const terms = document.getElementById('terms');
  const marketing = document.getElementById('marketing');
  const termsError = document.getElementById('terms-error');
  const message = document.getElementById('form-message');
  const strengthBars = document.querySelectorAll('.password-strength span');
  const strengthLabel = document.getElementById('strength-label');
  const submitBtn = form.querySelector('.submit-button');

  document.querySelectorAll('.toggle-password').forEach((button) => {
    button.addEventListener('click', () => {
      const input = document.getElementById(button.dataset.target);
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      button.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
      button.setAttribute('aria-pressed', String(show));
      button.innerHTML = `<i data-lucide="${show ? 'eye' : 'eye-off'}"></i>`;
      if (window.lucide) window.lucide.createIcons();
    });
  });

  function setError(input, messageText) {
    const error = document.getElementById(`${input.id}-error`);
    if (error) error.textContent = messageText;
    input.classList.toggle('invalid', Boolean(messageText));
  }

  function clearErrors() {
    Object.values(fields).forEach((input) => setError(input, ''));
    termsError.textContent = '';
    message.textContent = '';
    message.style.color = '';
  }

  fields.password.addEventListener('input', () => {
    const value = fields.password.value;
    let score = 0;
    if (value.length >= 8) score++;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    strengthBars.forEach((bar, index) => bar.classList.toggle('active', index < score));
    const labels = ['Mật khẩu cần có ít nhất 8 ký tự.', 'Mật khẩu yếu.', 'Mật khẩu trung bình.', 'Mật khẩu khá mạnh.', 'Mật khẩu mạnh.'];
    strengthLabel.textContent = labels[score];
    strengthLabel.classList.toggle('strong', score >= 3);
    if (fields.confirmPassword.value) {
      setError(fields.confirmPassword, fields.confirmPassword.value === value ? '' : 'Mật khẩu xác nhận chưa khớp.');
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors();
    let valid = true;

    if (!fields.firstName.value.trim()) {
      setError(fields.firstName, 'Vui lòng nhập họ.');
      valid = false;
    }
    if (!fields.lastName.value.trim()) {
      setError(fields.lastName, 'Vui lòng nhập tên.');
      valid = false;
    }

    const emailValue = fields.email.value.trim();
    if (!emailValue) {
      setError(fields.email, 'Vui lòng nhập địa chỉ email.');
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      setError(fields.email, 'Địa chỉ email không đúng định dạng.');
      valid = false;
    }

    const phoneValue = fields.phone.value.trim();
    if (!phoneValue) {
      setError(fields.phone, 'Vui lòng nhập số điện thoại.');
      valid = false;
    } else if (!/^[0-9+().\s-]{9,15}$/.test(phoneValue)) {
      setError(fields.phone, 'Số điện thoại không hợp lệ.');
      valid = false;
    }

    const password = fields.password.value;
    if (password.length < 8) {
      setError(fields.password, 'Mật khẩu phải có ít nhất 8 ký tự.');
      valid = false;
    }
    if (!fields.confirmPassword.value) {
      setError(fields.confirmPassword, 'Vui lòng xác nhận mật khẩu.');
      valid = false;
    } else if (fields.confirmPassword.value !== password) {
      setError(fields.confirmPassword, 'Mật khẩu xác nhận chưa khớp.');
      valid = false;
    }

    if (!terms.checked) {
      termsError.textContent = 'Bạn cần đồng ý với điều khoản và chính sách bảo mật để tiếp tục.';
      valid = false;
    }

    if (!valid) return;

    try {
      submitBtn.disabled = true;
      message.style.color = '#2878D0';
      message.textContent = 'Đang tạo tài khoản và mã hóa bảo mật...';

      await register({
        firstName: fields.firstName.value.trim(),
        lastName: fields.lastName.value.trim(),
        email: emailValue,
        phone: phoneValue,
        password,
        marketingOptIn: Boolean(marketing && marketing.checked)
      });

      message.style.color = '#16A34A';
      message.textContent = 'Tạo tài khoản thành công! Đang chuyển hướng...';

      setTimeout(() => {
        window.location.href = '/Frontend/Pages/my-account.html';
      }, 600);
    } catch (err) {
      message.style.color = '#DC2626';
      message.textContent = err.message || 'Không thể đăng ký tài khoản.';
    } finally {
      submitBtn.disabled = false;
    }
  });

  document.querySelectorAll('[data-provider]').forEach((button) => {
    button.addEventListener('click', () => {
      message.style.color = '#64748B';
      message.textContent = `Đăng ký bằng ${button.dataset.provider} cần được cấu hình xác thực OAuth.`;
    });
  });

  document.querySelectorAll('.static-link').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      message.style.color = '#64748B';
      message.textContent = 'Bạn cần bổ sung đường dẫn trang điều khoản và chính sách bảo mật.';
    });
  });

  Object.values(fields).forEach((input) => {
    input.addEventListener('input', () => {
      setError(input, '');
      message.textContent = '';
      message.style.color = '';
    });
  });
  terms.addEventListener('change', () => { termsError.textContent = ''; });
});
