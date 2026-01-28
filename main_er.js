const feedbackItems = document.querySelectorAll(".feedback-item");
const dots = document.querySelectorAll(".dot");

currentIndex = 0;
// vấn đề gặp phải : khi slide feedback-item[1] qua trái ( hiển thị ) thì
// lại đẩy feedback-item[0] qua phải feedback-item[1]
dots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    // Xóa active-dot ở tất cả dot

    dots.forEach((d) => d.classList.remove("active-dot"));
    // feedbackItems[currentIndex].classList.remove("switch-left");
    // feedbackItems[currentIndex].classList.remove("switch-right");

    // feedbackItems[currentIndex].style.transform = "";
    // feedbackItems[currentIndex].style.transition = "";
    feedbackItems.forEach((el, i) => {
      if (i <= index) {
        el.style.transform = "";
        el.style.transition = "";
      }
    });

    dot.classList.add("active-dot");
    // Dịch chuyển feedback-list sang item tương ứng
    //feedbackItem[index].style.transform = `translateX(-${index * 100}%)`;
    if (index > currentIndex) {
      // feedbackItems[index].style.transform = `translateX(-100%)`;
      // feedbackItems[index].style.transition = "all ease 0.3s";
      feedbackItems.forEach((el, i) => {
        if (i <= index) {
          el.style.transform = `translateX(-100%)`;
          el.style.transition = "all ease 0.3s";
          console.log("i=", i);
        }
      });

      //feedbackItems[index].classList.add("switch-left");
    } else if (index < currentIndex) {
      feedbackItems[index].style.transform = `translateX(100%)`;
      feedbackItems[index].style.transition = "all ease 0.3s";
      //feedbackItems[index].classList.add("switch-right");
    }
    currentIndex = index;
    console.log(currentIndex);
  });
});

// const feedbackList = document.querySelector(".feedback-list");
// const dots = document.querySelectorAll(".dot");

// let currentIndex = 0;
// const totalItems = dots.length;
// const intervalTime = 4000; // thời gian chuyển (ms) = 4 giây

// function showSlide(index) {
//   // Xóa active-dot ở tất cả dot
//   dots.forEach((d) => d.classList.remove("active-dot"));
//   dots[index].classList.add("active-dot");

//   // Dịch chuyển feedback-list sang item tương ứng
//   feedbackList.style.transform = `translateX(-${index * 100}%)`;
//   feedbackList.style.transition = "all ease 0.3s";
// }

// // Gắn sự kiện click cho dot
// dots.forEach((dot, index) => {
//   dot.addEventListener("click", () => {
//     currentIndex = index; // cập nhật index hiện tại
//     showSlide(currentIndex);
//   });
// });

// // Auto-slide sau vài giây
// setInterval(() => {
//   currentIndex++;
//   if (currentIndex >= totalItems) {
//     currentIndex = 0; // quay lại item đầu tiên
//   }
//   showSlide(currentIndex);
// }, intervalTime);
