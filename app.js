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

    // Count how many times this class was selected.
    cartCount(id) {
      let count = 0;

      for (let i = 0; i < this.cart.length; i++) {
        if (this.cart[i] === id) {
          count++;
        }
      }

      return count;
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
    },

    // Group selected classes and attach their quantities.
    cartItems() {
      let items = [];

      for (let i = 0; i < this.lessons.length; i++) {
        let lesson = this.lessons[i];
        let quantity = this.cartCount(lesson.id);

        if (quantity > 0) {
          items.push({
            id: lesson.id,
            subject: lesson.subject,
            location: lesson.location,
            price: lesson.price,
            image: lesson.image,
            imageAlt: lesson.imageAlt,
            quantity: quantity
          });
        }
      }

      return items;
    },

    // Add each class price multiplied by its selected quantity.
    cartTotal() {
      let total = 0;

      for (let i = 0; i < this.lessons.length; i++) {
        total = total + this.lessons[i].price * this.cartCount(this.lessons[i].id);
      }

      return total;
    }
  }
});

myApp.mount('#app');
