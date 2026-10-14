const { createApp } = Vue;

const myApp = createApp({
  // Shared page, cart and checkout state.
  data() {
    return {
      siteName: 'perch',
      showCheckout: false,
      cart: [],
      lessons: lessons,
      order: { name: '', phone: '' }
    };
  },

  // Actions triggered by the page controls.
  methods: {

    // Switch between the class list and the checkout page.
    toggleCheckout() {
      this.showCheckout = this.showCheckout ? false : true;
    },

    // Match a selected ID to its class details.
    lessonById(id) {
      for (let i = 0; i < this.lessons.length; i++) {
        if (this.lessons[i].id === id) {
          return this.lessons[i];
        }
      }
    },

    // Store one class ID for each selection.
    addToCart(lesson) {
      this.cart.push(lesson.id);
    }
  },

  // Values calculated from the current state.
  computed: {

    cartItemCount() {
      return this.cart.length;
    }
  }
});

myApp.mount('#app');
