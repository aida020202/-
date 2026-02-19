// Модалки (div вместо dialog — стабильно во всех браузерах)
const guideModal = document.getElementById('guide-modal');
const bookingModal = document.getElementById('booking-modal');
const quizModal = document.getElementById('quiz-modal');
const contactsModal = document.getElementById('contacts-modal');

function openModal(modal) {
  if (modal) modal.classList.remove('modal-hidden');
}

function closeModal(modal) {
  if (modal) modal.classList.add('modal-hidden');
}

// Слайд-шоу
let currentSlide = 0;
const slides = document.querySelectorAll('.slide');
const totalSlides = slides.length;
const slideshow = document.querySelector('.slideshow-container');
let slideInterval;

console.log('Слайдов найдено:', totalSlides);

function showSlide(index) {
  slides.forEach((slide, i) => {
    slide.classList.toggle('active', i === index);
  });
  
  // Обновляем точки навигации
  document.querySelectorAll('.dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === index);
  });
  
  console.log('Показан слайд:', index);
}

function nextSlide() {
  currentSlide = (currentSlide + 1) % totalSlides;
  showSlide(currentSlide);
}

function prevSlide() {
  currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
  showSlide(currentSlide);
}

function goToSlide(index) {
  currentSlide = index;
  showSlide(currentSlide);
  // Сбрасываем таймер при ручном переключении
  clearInterval(slideInterval);
  startAutoSlide();
}

function startAutoSlide() {
  slideInterval = setInterval(nextSlide, 6000); // Меняем каждые 6 секунд
}

function stopAutoSlide() {
  clearInterval(slideInterval);
}

// Листание мышкой (drag)
let isDragging = false;
let startX = 0;
let currentX = 0;

if (slideshow) {
  slideshow.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.pageX - currentX;
    slideshow.style.cursor = 'grabbing';
  });

  slideshow.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    e.preventDefault();
    currentX = e.pageX - startX;
  });

  slideshow.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    slideshow.style.cursor = 'grab';
    
    // Определяем направление и переключаем слайд
    if (currentX > 50) {
      prevSlide();
    } else if (currentX < -50) {
      nextSlide();
    }
    currentX = 0;
  });

  slideshow.addEventListener('mouseleave', () => {
    if (isDragging) {
      isDragging = false;
      slideshow.style.cursor = 'grab';
      currentX = 0;
    }
  });

  // Колесик мыши
  slideshow.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.deltaY > 0) {
      nextSlide();
    } else {
      prevSlide();
    }
  });
}

// Свайпы для мобильных
let touchStartX = 0;
let touchEndX = 0;

if (slideshow) {
  slideshow.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  });

  slideshow.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  });
}

function handleSwipe() {
  const swipeThreshold = 50;
  const diff = touchStartX - touchEndX;
  
  if (Math.abs(diff) > swipeThreshold) {
    if (diff > 0) {
      nextSlide(); // Свайп влево
    } else {
      prevSlide(); // Свайп вправо
    }
  }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  // Показываем первый слайд
  showSlide(0);
  
  // Запускаем автоматическую смену
  startAutoSlide();
  
  // Обработчики для точек навигации
  document.querySelectorAll('.dot').forEach((dot, index) => {
    dot.addEventListener('click', () => goToSlide(index));
  });
  
  // Останавливаем автосмену при наведении мыши
  if (slideshow) {
    slideshow.addEventListener('mouseenter', stopAutoSlide);
    slideshow.addEventListener('mouseleave', startAutoSlide);
  }
});

// Функция показа уведомлений
function showNotification(message, type = 'success') {
  // Удаляем существующие уведомления
  const existingNotifications = document.querySelectorAll('.notification');
  existingNotifications.forEach(n => n.remove());
  
  // Создаем новое уведомление
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  
  const icon = type === 'success' ? '✅' : '❌';
  const title = type === 'success' ? 'Успешно!' : 'Ошибка';
  
  notification.innerHTML = `
    <div class="notification-content">
      <div class="notification-icon">${icon}</div>
      <div class="notification-text">
        <h4>${title}</h4>
        <p>${message}</p>
      </div>
    </div>
    <button class="notification-close" aria-label="Закрыть">&times;</button>
  `;
  
  // Добавляем на страницу
  document.body.appendChild(notification);
  
  // Показываем уведомление
  setTimeout(() => {
    notification.classList.add('show');
  }, 100);
  
  // Закрытие по клику на крестик
  notification.querySelector('.notification-close').addEventListener('click', () => {
    closeNotification(notification);
  });
  
  // Автоматическое закрытие через 5 секунд
  setTimeout(() => {
    closeNotification(notification);
  }, 5000);
}

function closeNotification(notification) {
  notification.classList.remove('show');
  setTimeout(() => {
    if (notification.parentNode) {
      notification.remove();
    }
  }, 300);
}

// Обработка форм Formspree
document.querySelectorAll('.form-booking, .form-presentation').forEach(form => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(form);
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    // Показываем загрузку
    submitBtn.textContent = 'Отправка...';
    submitBtn.disabled = true;
    
    try {
      console.log('Отправка формы:', Object.fromEntries(formData));
      
      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });
      
      console.log('Статус ответа:', response.status);
      
      if (response.ok) {
        // Formspee возвращает 200 при успехе
        submitBtn.textContent = '✅ Отправлено!';
        submitBtn.style.background = 'var(--color-grunge-green)';
        
        // Очищаем форму
        form.reset();
        
        // Закрываем модалку если она есть
        const modal = form.closest('.modal');
        if (modal) {
          setTimeout(() => {
            modal.classList.add('modal-hidden');
          }, 1500);
        }
        
        // Показываем сообщение об успехе
        setTimeout(() => {
          showNotification('Заявка успешно отправлена! Мы свяжемся с вами в ближайшее время.');
        }, 500);
        
        // Возвращаем кнопку через 3 секунды
        setTimeout(() => {
          submitBtn.textContent = originalText;
          submitBtn.style.background = '';
          submitBtn.disabled = false;
        }, 3000);
        
      } else {
        throw new Error('Ошибка сервера');
      }
      
    } catch (error) {
      console.error('Ошибка:', error);
      submitBtn.textContent = '❌ Ошибка';
      submitBtn.style.background = '#dc3545';
      
      // Показываем ошибку пользователю
      showNotification('Ошибка отправки: ' + error.message + '\n\nПопробуйте еще раз или напишите нам напрямую в Telegram.', 'error');
      
      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.style.background = '';
        submitBtn.disabled = false;
      }, 3000);
    }
  });
});

document.querySelectorAll('[data-open-booking]').forEach(btn => {
  btn.addEventListener('click', () => openModal(bookingModal));
});

document.querySelectorAll('[data-open-quiz]').forEach(btn => {
  btn.addEventListener('click', () => openModal(quizModal));
});

function positionContactsPopover(trigger) {
  if (!contactsModal || !trigger) return;
  const rect = trigger.getBoundingClientRect();
  const offsetY = 8;

  // временно показать, чтобы измерить ширину
  contactsModal.classList.remove('modal-hidden');
  const modalWidth = contactsModal.offsetWidth || 0;
  const centerX = rect.left + rect.width / 2;
  let left = centerX - modalWidth / 2;
  left = Math.max(8, Math.min(left, window.innerWidth - modalWidth - 8));

  contactsModal.style.top = `${rect.bottom + offsetY}px`;
  contactsModal.style.left = `${left}px`;
  contactsModal.style.transform = 'none';
}

document.querySelectorAll('[data-open-contacts]').forEach(btn => {
  btn.addEventListener('click', (e) => {
    positionContactsPopover(e.currentTarget);
    // modal уже виден после positionContactsPopover
  });
});

// Закрытие: делегирование на document — работает всегда
document.addEventListener('click', (e) => {
  if (e.target.closest('.modal-close')) {
    const modal = e.target.closest('.modal');
    if (modal) closeModal(modal);
    return;
  }
  if (e.target.classList.contains('modal')) {
    closeModal(e.target);
  }
});

// Закрытие по Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal(guideModal);
    closeModal(bookingModal);
    closeModal(quizModal);
    closeModal(contactsModal);
  }
});

// Аккордеон FAQ
document.querySelectorAll('.accordion-trigger').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.accordion-item');
    item.classList.toggle('open');
    const content = item.querySelector('.accordion-content');
    content.style.maxHeight = content.style.maxHeight ? null : content.scrollHeight + 'px';
  });
});

// Форма презентации
document.getElementById('presentation-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);
  console.log('Presentation request:', Object.fromEntries(data));
  alert('Спасибо! Мы свяжемся с вами и отправим презентацию.');
  form.reset();
  closeModal(quizModal);
});

// Формы бронирования
document.querySelectorAll('.form-booking[data-form]').forEach(form => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    console.log('Booking form submitted:', Object.fromEntries(data));
    alert('Заявка отправлена! Мы свяжемся с вами в ближайшее время.');
    form.reset();
    closeModal(bookingModal);
  });
});

// Мобильное меню (бургер)
const burger = document.querySelector('.burger');
const navLinks = document.querySelector('.nav-links');
burger?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  burger.classList.toggle('active');
});

// Закрытие меню при клике на пункт меню
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    burger.classList.remove('active');
  });
});

// Закрытие меню при скролле страницы
let scrollTimeoutMenu;
window.addEventListener('scroll', () => {
  if (navLinks.classList.contains('open')) {
    clearTimeout(scrollTimeoutMenu);
    scrollTimeoutMenu = setTimeout(() => {
      navLinks.classList.remove('open');
      burger.classList.remove('active');
    }, 150);
  }
});

// Закрытие модалки контактов при скролле
let scrollTimeout;
window.addEventListener('scroll', () => {
  if (!contactsModal.classList.contains('modal-hidden')) {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      closeModal(contactsModal);
    }, 150);
  }
});
