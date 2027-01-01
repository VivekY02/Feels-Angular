import { afterNextRender, Component, CUSTOM_ELEMENTS_SCHEMA, HostListener, inject, Injector, signal } from '@angular/core';

type Page = 'home' | 'shop' | 'founder';

declare const Swiper: any;
declare global {
  interface Window { PAYMENT_LINKS?: Record<string, string>; }
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA], // allows <lord-icon>
})
export class App {
  readonly products = [
    { id: 'bag', name: 'Leather Bag', price: '15,000' },
    { id: 'shoes', name: 'Leather Shoes', price: '10,000' },
    { id: 'wallet', name: 'Leather Wallet', price: '3,000' },
  ];
  readonly page = signal<Page>('home');
  readonly scrolled = signal(false);
  readonly year = new Date().getFullYear();
  private readonly injector = inject(Injector);

  constructor() {
    afterNextRender(() => this.startHome());
  }

  go(event: Event, page: Page, section?: string) {
    event.preventDefault();
    const changed = this.page() !== page;
    this.page.set(page);
    const move = () => {
      if (changed && page === 'home') this.startHome();
      if (section) document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
      else window.scrollTo(0, 0);
    };
    if (changed) afterNextRender(move, { injector: this.injector });
    else move();
  }

  // Slider and animations from the original home page
  private startHome() {
    if (typeof Swiper !== 'undefined') {
      new Swiper('.slider-wrapper', {
        rewind: true,
        grabCursor: true,
        spaceBetween: 30,
        pagination: { el: '.swiper-pagination', clickable: true },
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        breakpoints: { 0: { slidesPerView: 1 }, 620: { slidesPerView: 2 }, 1100: { slidesPerView: 3 } },
      });
    }
    this.animate();
  }

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled.set(window.scrollY > 50);
    this.animate();
  }

  private animate() {
    document.querySelectorAll<HTMLElement>('.temp-item').forEach((item, i) => {
      item.style.transitionDelay = `${i * 250}ms`;
      if (item.getBoundingClientRect().top < window.innerHeight / 1.2) item.classList.add('animated');
    });
  }

  // Tries a second file name if the first photo is missing
  fallback(event: Event, file: string) {
    const img = event.target as HTMLImageElement;
    if (!img.src.endsWith(file)) img.src = 'public/' + file;
  }

  buy(id: string) {
    const link = window.PAYMENT_LINKS?.[id];
    if (link) window.location.href = link;
    else alert('Online payment for this product is not set up yet.');
  }
}
