// Ko nên dùng cách slide từng feedbackItem mà nên slide cả feedbackList
// Vì nếu slide từng feedbackItem rất tốn công

// ban đầu fbitem[0] đang hiển thị , fbitem[1:2] bị che bên phải
// click dot[1] => đẩy fbitem[0],fbitem[1] qua trái translate -100%
//click dot[1] => đẩy fbitem[0],fbitem[1] qua trái translate -200% , đẩy fbitem[2] qua trái translate -100%
// VD click dot[1] => translateX(-100%) cho feedbackItem[0],feedbackItem[1] hiển thị feedbackItem[1]
// click dot[2] => translateX(-200%) cho feedbackItem[0],feedbackItem[1], translateX(-100%) cho feedbackItem[2] hiển thị feedbackItem[2]

// Thay vì translate từng feedbackItem , rất tốn công tính toán
// slide toàn bộ feedbackList với width feedbackItem = width feedbackList = 1170px
// click dot[1] => translateX(-100%) feedbackList => show feedbackItem[1]
// Cần bọc feedbackList trong 1 wrap overflow hidden
// Slide feedback items by calculating pixel offset (more reliable)

// click fb_dot => slide fb_list => show fb_item
// click blog_dot => slide bloglist => show blog-3-items

// click fb_dot => slideFBList

/*

// ======== Code OK nhưng cần refrac lại code ========

document.addEventListener("DOMContentLoaded", () => {
  const feedbackList = document.querySelector(".feedback-list");
  const feedbackItems = document.querySelectorAll(".feedback-item");

  const feedback = document.querySelector(".feedback");

  //const fb_dots = document.querySelectorAll(".dot");
  const fb_dots = feedback.querySelectorAll(".dot");

  if (!feedbackList || feedbackItems.length === 0 || fb_dots.length === 0) return;
  let currentFBIndex = 0;
  let fb_item_width = feedbackItems[0].clientWidth;
  // ko can thiet
  function updatefb_item_width() {
    // recompute width (useful on resize)
    fb_item_width = feedbackItems[0].clientWidth;
  }

  // slide fb_list
  function FBList_slide(index) {
    if (index < 0) index = 0;
    if (index >= feedbackItems.length) index = feedbackItems.length - 1;

    // update fb_dots
    fb_dots.forEach((d) => d.classList.remove("active-dot"));
    if (fb_dots[index]) fb_dots[index].classList.add("active-dot");

    // translate by px for reliability
    const offset = -index * fb_item_width;
    feedbackList.style.transform = `translateX(${offset}px)`;
    feedbackList.style.transition = "transform 0.3s ease";

    currentFBIndex = index;
    // debug log to verify behavior in browser console
    // console.log("FBList_slide", index, "offset", offset, "fb_item_width", fb_item_width);
  }

  // attach handlers
  fb_dots.forEach((dot, index) => {
    dot.addEventListener("click", () => FBList_slide(index));
  });

  // recompute width on resize
  window.addEventListener("resize", () => {
    updatefb_item_width();

    // keep current slide aligned after resize
    FBList_slide(currentFBIndex);
  });

  // init
  updatefb_item_width();
  FBList_slide(0);
});

// slide blogList
document.addEventListener("DOMContentLoaded", () => {
  const blogList = document.querySelector(".blog-list");
  const blog_3_Items = document.querySelectorAll(".blog-3-items");
  const blog = document.querySelector(".blog");

  const blog_dots = blog.querySelectorAll(".dot");
  if (!blogList || blog_3_Items.length === 0 || blog_dots.length === 0) return;
  let current_blog_3_Index = 0;
  let blog_3_item_width = blog_3_Items[0].clientWidth;
  // ko can thiet
  function updateblog_3_items_width() {
    // recompute width (useful on resize)
    blog_3_item_width = blog_3_Items[0].clientWidth;
  }

  // slide fb_list
  function BlogList_slide(index) {
    if (index < 0) index = 0;
    if (index >= blog_3_Items.length) index = blog_3_Items.length - 1;

    // update blog_dots
    blog_dots.forEach((d) => d.classList.remove("active-dot"));
    // thêm active-dot vào
    if (blog_dots[index]) blog_dots[index].classList.add("active-dot");

    // translate by px for reliability
    const offset = -index * blog_3_item_width;
    blogList.style.transform = `translateX(${offset}px)`;
    blogList.style.transition = "transform 0.3s ease";

    current_blog_3_Index = index;
    // debug log to verify behavior in browser console
    // console.log("FBList_slide", index, "offset", offset, "fb_item_width", fb_item_width);
  }

  // attach handlers => lấy index của dot dc click
  blog_dots.forEach((dot, index) => {
    dot.addEventListener("click", () => BlogList_slide(index));
  });

  // recompute width on resize
  window.addEventListener("resize", () => {
    updateblog_3_items_width();

    // keep current slide aligned after resize
    BlogList_slide(current_blog_3_Index);
  });

  // init
  updateblog_3_items_width();
  BlogList_slide(0);
});

*/

// Refactor: Tạo hàm slider chung (DRY principle)
function initSlider(containerSelector, itemSelector, dotSelector) {
  const container = document.querySelector(containerSelector);
  const items = document.querySelectorAll(itemSelector);
  const dots = document.querySelectorAll(dotSelector);

  if (!container || items.length === 0 || dots.length === 0) return;

  let currentIndex = 0;
  let itemWidth = items[0].clientWidth;
  let resizeTimeout; // Debounce timer
  let isTransitioning = false; // Cờ kiểm tra đang slide

  // Cập nhật width (gọi khi cần)
  function updateItemWidth() {
    itemWidth = items[0].clientWidth;
  }

  // Slide function
  function slide(index) {
    if (isTransitioning) return; // Tránh click lặp

    // Clamp index
    index = Math.max(0, Math.min(index, items.length - 1));

    // Update dots
    dots.forEach((d) => d.classList.remove("active-dot"));
    dots[index]?.classList.add("active-dot");

    // Chỉ dùng transform (không làm reflow)
    // Translate
    // const offset = -index * itemWidth;
    const offset = -index * 100;
    container.style.willChange = "transform";

    // container.style.transform = `translateX(${offset}px)`;
    container.style.transform = `translateX(${offset}%)`;

    container.style.transition = "transform 0.3s ease";

    currentIndex = index;
    isTransitioning = true;

    // Thêm pointer-events: none khi đang slide để tránh click lặp:
    /*
    container.style.pointerEvents = "none";
    setTimeout(() => {
      container.style.pointerEvents = "auto";
    }, 300); // Bằng transition time
    */
    setTimeout(() => {
      isTransitioning = false;
      container.style.willChange = "auto"; // Reset
    }, 300);
  }

  // Attach dot click handlers
  /*
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => slide(index));
  });
  */
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => slide(index), { passive: true });
  });

  // Debounce resize (chỉ update khi resize kết thúc)
  /*
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      updateItemWidth();
      slide(currentIndex);
    }, 250); // 250ms delay
  });
  */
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

  // Init
  updateItemWidth();
  slide(0);
}

// Init sliders khi DOM ready
document.addEventListener("DOMContentLoaded", () => {
  initLazyLoading();

  // course-slide
  initCoursePager();

  // Feedback slider
  initSlider(".feedback__list", ".feedback__item", ".feedback__dot");

  // Blog slider
  initSlider(".blog__list", ".blog__item", ".blog__dot");
});

/* ===== lazy load ====*/
//thay vì để trình duyệt tự xử lý qua thuộc tính loading="lazy",
// chủ động kiểm soát quá trình lazy‑load bằng JS.
function initLazyLoading() {
  // chọn tất cả ảnh có data-src thay vì src
  const images = document.querySelectorAll("img[data-src]");
  // Dùng IntersectionObserver để theo dõi khi ảnh đi vào vùng nhìn thấy (viewport).
  const imageObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        // Khi ảnh bắt đầu xuất hiện (entry.isIntersecting
        if (entry.isIntersecting) {
          const img = entry.target;
          // gán img.src = img.dataset.src → lúc này trình duyệt mới tải ảnh.
          img.src = img.dataset.src;
          // Sau đó bỏ data-src và ngừng quan sát ảnh đó.
          img.removeAttribute("data-src");
          observer.unobserve(img);
        }
      });
    },
    {
      rootMargin: "200px", // Load ảnh trước khi vào viewport 50px
    }
  );

  images.forEach((img) => imageObserver.observe(img));
}

/* slide course */
/* tạo 1 pager trượt ngang cho course-list */
function initCoursePager() {
  // phần tử bao chứa có chiều rộng giới hạn vùng nhìn
  const wrapper = document.querySelector(".popular-courses__wrapper");
  // dải chứa các item, sẽ được translateX để trượt
  const list = document.querySelector(".popular-courses__list");
  // NodeList các phần tử .course-item
  const items = list ? list.querySelectorAll(".popular-courses__item") : null;
  // nút điều hướng
  const btnLeft = document.querySelector(".slide-left");
  const btnRight = document.querySelector(".slide-right");
  if (!wrapper || !list || !items || items.length === 0 || !btnLeft || !btnRight) return;

  let itemWidth = 0;
  let gap = 0;
  let itemTotalWidth = 0;
  let visibleCount = 1;
  let maxOffset = 0; // positive value (px) max can scroll
  let currentOffset = 0; // positive px scrolled from left

  function updateSizes() {
    // recompute item size and gap
    const rect = items[0].getBoundingClientRect();
    itemWidth = rect.width;
    const cs = getComputedStyle(list);
    // computed gap usually returned in px; fallback to 0
    gap = parseFloat(cs.gap || cs.columnGap || "0") || 0;
    itemTotalWidth = itemWidth + gap;
    visibleCount = Math.max(1, Math.floor(wrapper.clientWidth / itemTotalWidth));
    const totalTrack = items.length * itemTotalWidth - gap; // remove trailing gap
    maxOffset = Math.max(0, totalTrack - wrapper.clientWidth);
    console.log(`maxOffset:${maxOffset}`);
  }

  function setOffset(px) {
    currentOffset = Math.max(0, Math.min(px, maxOffset));
    console.log(`px:${px}`);
    console.log(`currentOffset: ${currentOffset}`);
    list.style.willChange = "transform";
    list.style.transition = "transform 0.35s ease";
    // list.style.transform = `translateX(${-currentOffset}px)`;
    list.style.transform = `translateX(${-currentOffset}px)`;
    // remove will-change after transition
    clearTimeout(setOffset._t);
    setOffset._t = setTimeout(() => (list.style.willChange = "auto"), 400);
  }

  function slideNext() {
    setOffset(currentOffset + visibleCount * itemTotalWidth);
  }
  function slidePrev() {
    setOffset(currentOffset - visibleCount * itemTotalWidth);
  }

  // debounce helper
  // gom các sự kiện resize liên tiếp, chỉ chạy cập nhật sau khi người dùng dừng resize ~200ms
  function debounce(fn, wait = 200) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  }

  // attach
  btnRight.addEventListener("click", slideNext, { passive: true });
  btnLeft.addEventListener("click", slidePrev, { passive: true });

  // update sizes on resize (debounced)
  window.addEventListener(
    "resize",
    debounce(() => {
      const prevMax = maxOffset;
      updateSizes();
      // make sure current offset still valid
      currentOffset = Math.min(currentOffset, maxOffset);
      console.log(`resize : currentOffset: ${currentOffset}`);
      setOffset(currentOffset);
    }, 200),
    { passive: true }
  );

  // init
  updateSizes();
  setOffset(0);
}

/*
const feedbackList = document.querySelector('.feedback-list');
const fb_dots = document.querySelectorAll('.dot');

let currentFBIndex = 0;
const totalItems = fb_dots.length;
const intervalTime = 4000; // thời gian chuyển (ms) = 4 giây

function FBList_slide(index) {
  // Xóa active-dot ở tất cả dot
  fb_dots.forEach(d => d.classList.remove('active-dot'));
  fb_dots[index].classList.add('active-dot');

  // Dịch chuyển feedback-list sang item tương ứng
  feedbackList.style.transform = `translateX(-${index * 100}%)`;
  feedbackList.style.transition = 'all ease 0.3s';
}

// Gắn sự kiện click cho dot
fb_dots.forEach((dot, index) => {
  dot.addEventListener('click', () => {
    currentFBIndex = index; // cập nhật index hiện tại
    FBList_slide(currentFBIndex);
  });
});

// Auto-slide sau vài giây
setInterval(() => {
  currentFBIndex++;
  if (currentFBIndex >= totalItems) {
    currentFBIndex = 0; // quay lại item đầu tiên
  }
  FBList_slide(currentFBIndex);
}, intervalTime);

*/
