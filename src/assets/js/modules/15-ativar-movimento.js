  // Só ocultar elementos para revelação depois de registrar os observadores.
  if (!reduce && 'IntersectionObserver' in window) document.documentElement.classList.add('js');
