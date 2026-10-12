const { createApp } = Vue;

const myApp = createApp({
  // Shared page, cart and checkout state.
  data() {
    return {
      siteName: 'perch',
      showCheckout: false,
      cart: [],
      order: { name: '', phone: '' }
    };
  },

  // Actions triggered by the page controls.
  methods: {

    // Switch between the class list and the checkout page.
    toggleCheckout() {
      this.showCheckout = this.showCheckout ? false : true;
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
