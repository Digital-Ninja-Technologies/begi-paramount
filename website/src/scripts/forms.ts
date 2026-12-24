import { currentRef } from './referral';

// Sends enquiry forms to PUBLIC_FORMS_ENDPOINT. Until that is set, the form
// tells the visitor to email instead, so nothing is silently lost.
export function wireForms() {
  const params = new URLSearchParams(location.search);

  document.querySelectorAll<HTMLFormElement>('form[data-enquiry]').forEach((form) => {
    // Links such as /request-a-quote?division=... open the form with the choice already made.
    form.querySelectorAll<HTMLSelectElement>('select[data-prefill]').forEach((select) => {
      const wanted = params.get(select.dataset.prefill!);
      if (wanted && [...select.options].some((o) => o.value === wanted)) select.value = wanted;
    });

    const date = form.querySelector<HTMLInputElement>('input[data-min-today]');
    if (date) {
      const now = new Date();
      date.min = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
    }

    const file = form.querySelector<HTMLInputElement>('input[data-max-mb]');
    file?.addEventListener('change', () => {
      const max = Number(file.dataset.maxMb);
      const tooBig = (file.files?.[0]?.size ?? 0) > max * 1024 * 1024;
      file.setCustomValidity(tooBig ? `This file is larger than ${max} MB. Please choose a smaller one.` : '');
      if (tooBig) file.reportValidity();
    });

    const status = form.querySelector<HTMLElement>('.form-status')!;
    const email = form.dataset.fallbackEmail ?? '';
    const show = (kind: 'ok' | 'warn' | 'error', text: string) => {
      status.hidden = false;
      status.dataset.kind = kind;
      status.textContent = text;
      status.focus();
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      form.querySelector<HTMLInputElement>('input[name="ref"]')!.value = currentRef();

      const endpoint = form.getAttribute('action');
      if (!endpoint) {
        show('warn', `Online enquiries are not switched on yet. Please email ${email} and we will reply.`);
        return;
      }
      const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
      button.disabled = true;
      try {
        const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        show('ok', form.dataset.success!);
      } catch {
        show('error', `Sorry, your enquiry did not send. Please try again or email ${email}.`);
      } finally {
        button.disabled = false;
      }
    });
  });
}
