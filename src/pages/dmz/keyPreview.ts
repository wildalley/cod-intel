import * as L from 'leaflet';
import { biliDoor, biliLabel, keyVideo, keyVideoLabel, type Preview, type Translate } from './keyLinks';

export function bindKeyPreview(marker: L.Marker, map: L.Map, key: Preview, tr: Translate, approx: boolean) {
  let timer = 0;
  let card: HTMLElement | undefined;
  const popup = L.popup({
    autoPan: false,
    closeButton: false,
    offset: [0, -13],
    className: 'key-map-popup',
    maxWidth: 270,
    minWidth: 185,
  });

  function cancelClose() {
    window.clearTimeout(timer);
  }

  function close() {
    cancelClose();
    popup.remove();
  }

  function scheduleClose() {
    cancelClose();
    timer = window.setTimeout(close, 240);
  }

  function open() {
    if (marker.getElement()?.dataset.stack) return;
    cancelClose();
    if (!card) {
      card = document.createElement('article');
      card.className = 'key-preview';
      const heading = document.createElement('strong');
      heading.textContent = tr(key.name);
      card.append(heading);
      const location = document.createElement('p');
      location.textContent = [key.grid, approx && tr('大致位置'), tr(key.place)].filter(Boolean).join(' · ');
      card.append(location);
      const door = key.media?.photo;
      if (door) {
        const image = document.createElement('img');
        image.src = door;
        image.alt = tr(key.media?.caption ?? '钥匙门实拍');
        image.addEventListener('error', () => image.remove(), { once: true });
        card.append(image);
        if (key.media?.caption) {
          const caption = document.createElement('small');
          caption.textContent = tr(key.media.caption);
          card.append(caption);
        }
      }
      if (key.obtain) {
        const obtain = document.createElement('div');
        obtain.className = 'key-preview-obtain';
        obtain.textContent = tr('获取：{text}', { text: tr(key.obtain) });
        card.append(obtain);
      }
      if (key.pickups?.length) {
        const chain = document.createElement('div');
        chain.className = 'key-preview-chain';
        chain.textContent = tr('含 {n} 张钥匙拾取 / 解锁步骤实拍，点击标点查看', { n: key.pickups.length });
        card.append(chain);
      } else if (key.related?.length) {
        const chain = document.createElement('div');
        chain.className = 'key-preview-chain';
        chain.textContent = tr('含 {n} 处关联钥匙 / 密码位置，点击标点查看', { n: key.related.length });
        card.append(chain);
      }
      const video = document.createElement('a');
      video.href = keyVideo(key);
      video.target = '_blank';
      video.rel = 'noopener noreferrer';
      video.textContent = `${keyVideoLabel(key, tr)} ↗`;
      card.append(video);
      const bili = video.cloneNode(false) as HTMLAnchorElement;
      bili.href = biliDoor(key);
      bili.textContent = biliLabel(key, tr) + ' ↗';
      card.append(bili);
      if (!door && key.media?.guide) {
        const guide = document.createElement('a');
        guide.href = key.media.guide;
        guide.target = '_blank';
        guide.rel = 'noopener noreferrer';
        guide.textContent = tr('钥匙攻略来源') + ' ↗';
        card.append(guide);
      }
      card.addEventListener('pointerenter', cancelClose);
      card.addEventListener('pointerleave', scheduleClose);
      card.addEventListener('focusin', cancelClose);
      card.addEventListener('focusout', scheduleClose);
      L.DomEvent.disableClickPropagation(card);
    }
    popup.setLatLng(marker.getLatLng()).setContent(card).openOn(map);
  }

  const onFocus = () => open();
  marker.on('mouseover', open);
  marker.on('mouseout', scheduleClose);
  marker.on('click', close);
  marker.on('add', () => {
    const element = marker.getElement();
    element?.addEventListener('focus', onFocus);
    element?.setAttribute('aria-label', tr(key.name));
    element?.addEventListener('blur', scheduleClose);
  });
  marker.on('remove', close);
}
