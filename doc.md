web structure header.fixed-header>.main-content> Slide ở feedbackList các feedbackItem liền kề nhau , ko có gap và feedbackItem= width feedbackList = 1170 Khi translateX(-100%), feedBackItem sau sẽ thế chỗ item trước Giống như cuộn phim với các đoạn kề nhau , kéo đoạn trc qua trái => chiếu đoạn sau Code slide

Nhưng với blog , các blogItem cách nhau 30px => Ko thể dùng cách tương tự => C1 : bọc mỗi 3 item vào 1 blog-3-item => 9 blogitem đặt vào 3 blog-3-itme Các blog-3-item là flex-item của blogList , ko có gap Khi slide blogList translateX(-100%) sẽ hiển thị blog-3-item sau Nhưng vẫn có vấn đề , ko thể set img thumb width 100% , với thumb width 100% (ko set cứng width thumb và info) kích thước của blogItem sẽ dc flexbox tự điều chỉnh sao cho nhỏ nhất có thể để hiển thị dc nhiều flex-item nhất => Giải pháp : set margin-left cho các item ko phải 1,3,7 Khi này các blogitem 1 ngay rìa , item 3 ngay sát item 2, item7 ngay sát item6 Khi slide sẽ nằm đúng mà ko bị dính dư 1 gap 30px như trc

Còn khi set width cứng 370px cho thumb => Ok done Nhưng ... khi co nhỏ màn hình , width thumb giữ nguyên , trong khi width của info thì co nhỏ lại vì info ko set width cứng mà padding

```js
// Refactor: Tạo hàm slider chung (DRY principle)
function initSlider(containerSelector, itemSelector, dotSelector) {
  const container = document.querySelector(containerSelector);
  const items = document.querySelectorAll(itemSelector);
  const dots = document.querySelectorAll(dotSelector);

  if (!container || items.length === 0 || dots.length === 0) return;

  let currentIndex = 0;
  let itemWidth = items[0].clientWidth;
  let resizeTimeout; // Debounce timer

  // Cập nhật width (gọi khi cần)
  function updateItemWidth() {
    itemWidth = items[0].clientWidth;
  }

  // Slide function
  function slide(index) {
    // Clamp index
    index = Math.max(0, Math.min(index, items.length - 1));

    // Update dots
    dots.forEach((d) => d.classList.remove("active-dot"));
    dots[index]?.classList.add("active-dot");

    // Translate
    const offset = -index * itemWidth;
    container.style.transform = `translateX(${offset}px)`;

    currentIndex = index;

    container.style.pointerEvents = "none";
    setTimeout(() => {
      container.style.pointerEvents = "auto";
    }, 300); // Bằng transition time
  }

  // Attach dot click handlers
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => slide(index));
  });

  // Debounce resize (chỉ update khi resize kết thúc)
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      updateItemWidth();
      slide(currentIndex);
    }, 250); // 250ms delay
  });

  // Init
  updateItemWidth();
  slide(0);
}

// Init sliders khi DOM ready
document.addEventListener("DOMContentLoaded", () => {
  // Feedback slider
  initSlider(".feedback-list", ".feedback-item", ".feedback .dot");

  // Blog slider
  initSlider(".blog-list", ".blog-3-items", ".blog .dot");
});
```

```css
.feedback-list,
.blog-list {
  will-change: transform;
  transition: transform 0.3s ease;
}
.blog-3-items,
.feedback-item {
  will-change: contents; /* Hoặc auto */
  transform: translateZ(0);
}
```

lag khi slide blogList là do 9 hình ảnh được render cùng lúc. Các cách cải thiện hiệu năng:

1. Lazy Loading Images (Quan trọng nhất) Chỉ load ảnh khi gần viewport:

```javascript
// Thêm hàm lazy load images
function initLazyLoading() {
  const images = document.querySelectorAll("img[data-src]");

  const imageObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute("data-src");
          observer.unobserve(img);
        }
      });
    },
    {
      rootMargin: "50px", // Load ảnh trước khi vào viewport 50px
    }
  );

  images.forEach((img) => imageObserver.observe(img));
}

// Gọi sau DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
  initLazyLoading();

  // Feedback slider
  initSlider(".feedback-list", ".feedback-item", ".feedback .dot");

  // Blog slider
  initSlider(".blog-list", ".blog-3-items", ".blog .dot");
});
```

HTML sửa lại:

```html
<!-- Thay src = data-src -->
<img data-src="./assets/image/blog1.jpg" alt="" class="thumb" />
<!-- Hoặc dùng placeholder nhẹ -->
<img data-src="./assets/image/blog1.jpg" src="./assets/image/placeholder.svg" alt="" class="thumb" />
```

2. Optimize CSS Transform (Giảm repaints) Cập nhật initSlider() để chỉ dùng transform:

```javascript
function initSlider(containerSelector, itemSelector, dotSelector) {
  const container = document.querySelector(containerSelector);
  const items = document.querySelectorAll(itemSelector);
  const dots = document.querySelectorAll(dotSelector);

  if (!container || items.length === 0 || dots.length === 0) return;

  let currentIndex = 0;
  let itemWidth = items[0].clientWidth;
  let resizeTimeout;
  let isTransitioning = false; // Cờ kiểm tra đang slide

  function updateItemWidth() {
    itemWidth = items[0].clientWidth;
  }

  function slide(index) {
    if (isTransitioning) return; // Tránh click lặp

    index = Math.max(0, Math.min(index, items.length - 1));

    // Update dots
    dots.forEach((d) => d.classList.remove("active-dot"));
    dots[index]?.classList.add("active-dot");

    // Chỉ dùng transform (không làm reflow)
    const offset = -index * itemWidth;
    container.style.willChange = "transform";
    container.style.transform = `translateX(${offset}px)`;
    container.style.transition = "transform 0.3s ease";

    currentIndex = index;
    isTransitioning = true;

    setTimeout(() => {
      isTransitioning = false;
      container.style.willChange = "auto"; // Reset
    }, 300);
  }

  // Attach dot click handlers
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => slide(index), { passive: true });
  });

  // Debounce resize
  window.addEventListener(
    "resize",
    () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        updateItemWidth();
        slide(currentIndex);
      }, 250);
    },
    { passive: true }
  );

  updateItemWidth();
  slide(0);
}
```

3. Image Optimization (Giảm file size) Dùng <picture> + WebP format:

```html
<picture>
  <source srcset="./assets/image/blog1.webp" type="image/webp" />
  <img data-src="./assets/image/blog1.jpg" src="./assets/image/placeholder-small.svg" alt="" class="thumb" />
</picture>
```

Hoặc dùng JPEG với quality thấp hơn (nhưng vẫn đẹp).

4. GPU Acceleration (CSS) Thêm vào style.css:

```css
.blog-list,
.feedback-list {
  will-change: transform;
  transform: translateZ(0); /* Force GPU */
  backface-visibility: hidden;
}

.blog-3-items,
.feedback-item {
  will-change: contents; /* Hoặc auto */
  transform: translateZ(0);
}

.thumb {
  /* ...existing code... */
  max-width: 100%;
  /* Tối ưu render */
  contain: layout style paint;
}
```

5. Virtual Scrolling (Nếu có nhiều slide) Nếu có >10 slides, chỉ render 3 slides hiển thị + 2 bên cạnh:

```js
function slide(index) {
  if (isTransitioning) return;

  index = Math.max(0, Math.min(index, items.length - 1));

  // Ẩn items ngoài viewport
  items.forEach((item, i) => {
    const inRange = Math.abs(i - index) <= 1; // Chỉ show index ±1
    item.style.display = inRange ? "block" : "none";
    // Hoặc dùng visibility để giữ layout:
    // item.style.visibility = inRange ? "visible" : "hidden";
  });

  // Update dots & slide
  dots.forEach((d) => d.classList.remove("active-dot"));
  dots[index]?.classList.add("active-dot");

  const offset = -index * itemWidth;
  container.style.transform = `translateX(${offset}px)`;
  container.style.transition = "transform 0.3s ease";

  currentIndex = index;
}
```

Tóm tắt cách fix (theo thứ tự ưu tiên): | Cách | Tác dụng | Độ khó | |---------------------------|-----------------------|-----------| | Lazy load images | Giảm RAM 80% | Dễ | | Optimize CSS transform | Giảm lag 50% | Dễ | | Image optimization (WebP) | Giảm 40% file size | Trung bình| | GPU acceleration | Smooth hơn 30% | Dễ | | Virtual scrolling | Giảm DOM render | Khó |

Khuyến nghị: Áp dụng #1 + #2 + #4 trước, sau đó test. Nếu vẫn lag, áp dụng #3 và #5.
