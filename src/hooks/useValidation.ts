export function validateForm(
  formRef: React.RefObject<HTMLFormElement | null>
): boolean {

  if (!formRef.current) return false;

  let valid = true;

  formRef.current
    .querySelectorAll<
      HTMLInputElement |
      HTMLSelectElement |
      HTMLTextAreaElement
    >('.Required')
    .forEach(input => {

      const group =
        input.closest('.validation-group');

      const existing =
        group?.querySelector('.validation-error');

      if (existing) {
        existing.remove();
      }

      const value =
        input.value?.trim?.() ?? input.value;

      if (!value) {

        valid = false;

        input.classList.add('is-invalid');

        const label =
          group?.querySelector('label')?.textContent ||
          input.getAttribute('placeholder') ||
          'This field';

        const err =
          document.createElement('div');

        err.className =
          'invalid-feedback validation-error';

        err.textContent =
          `${label} is required`;

        input.after(err);

      } else {

        input.classList.remove('is-invalid');
      }
    });

  return valid;
}

export function clearFieldError(
  e: React.ChangeEvent<
    HTMLInputElement |
    HTMLSelectElement |
    HTMLTextAreaElement
  >
) {

  const input = e.target;

  const group =
    input.closest('.validation-group');

  const existing =
    group?.querySelector('.validation-error');

  if (existing) {
    existing.remove();
  }

  input.classList.remove('is-invalid');
}