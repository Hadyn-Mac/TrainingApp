export function validateForm(formRef: React.RefObject<HTMLFormElement | null>): boolean {
  if (!formRef.current) return false;
  let valid = true;

  formRef.current.querySelectorAll<HTMLInputElement>('.Required').forEach(input => {
    const group = input.closest('.mb-2, .mb-3');
    const existing = group?.querySelector('.validation-error');
    if (existing) existing.remove();

    if (!input.value.trim()) {
      valid = false;
      input.classList.add('is-invalid');
      const err = document.createElement('div');
      err.className = 'invalid-feedback validation-error';
      err.textContent = `${input.placeholder || 'This field'} is required`;
      input.after(err);
    } else {
      input.classList.remove('is-invalid');
    }
  });

  return valid;
}