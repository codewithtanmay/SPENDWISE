export function setText(root, selector, value) {
  const element = root.querySelector(selector);
  if (element) element.textContent = String(value ?? '');
  return element;
}

export function setVisible(element, visible) {
  if (element) element.hidden = !visible;
}

export function cloneTemplate(root, templateId) {
  const template = root.querySelector(`#${templateId}`);
  if (!(template instanceof HTMLTemplateElement)) {
    throw new Error(`Missing HTML template: ${templateId}`);
  }
  return template.content.cloneNode(true);
}

export function populateSelect(select, options, selectedValue, firstOption = null) {
  if (!select) return;
  const fragment = document.createDocumentFragment();

  if (firstOption) {
    const option = document.createElement('option');
    option.value = firstOption.value;
    option.textContent = firstOption.label;
    fragment.append(option);
  }

  for (const item of options) {
    const option = document.createElement('option');
    option.value = item.value;
    option.textContent = item.label;
    fragment.append(option);
  }

  select.replaceChildren(fragment);
  select.value = selectedValue;
  if (select.value !== selectedValue && select.options.length) {
    select.selectedIndex = 0;
  }
}

export function setTone(element, tones, activeTone) {
  if (!element) return;
  element.classList.remove(...tones);
  element.classList.add(activeTone);
}
