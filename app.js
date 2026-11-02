const { createApp } = Vue;

const myApp = createApp({
  // Shared page, cart and checkout state.
  data() {
    return {
      siteName: 'perch',
      showCheckout: false,
      submitted: false,
      cart: [],
      lessons: lessons,
      sortBy: '',
      sortOrder: 'ascending',
      searchQuery: '',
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

    // Subtract the selected quantity from the class capacity.
    spacesLeft(lesson) {
      return lesson.spaces - this.cartCount(lesson.id);
    },

    canAddToCart(lesson) {
      return this.spacesLeft(lesson) > 0;
    },

    // Store one class ID for each selection.
    addToCart(lesson) {
      if (this.canAddToCart(lesson)) {
        this.cart.push(lesson.id);
        this.submitted = false;
      }
    },

    // Remove one matching ID and keep the other selections.
    removeFromCart(id) {
      let remainingCart = [];
      let removed = false;

      for (let i = 0; i < this.cart.length; i++) {
        if (this.cart[i] === id) {
          if (!removed) {
            removed = true;
          } else {
            remainingCart.push(this.cart[i]);
          }
        } else {
          remainingCart.push(this.cart[i]);
        }
      }

      this.cart = remainingCart;
      this.submitted = false;
    },

    // Show confirmation when the checkout details are valid.
    placeOrder() {
      if (this.canCheckout) {
        this.submitted = true;
      }
    }
  },

  // Values calculated from the current state.
  computed: {

    // Accept a nonempty name containing English letters only.
    validName() {
      return /^[A-Za-z]+$/.test(this.order.name);
    },

    // Accept a UAE mobile like 050 123 4567, +971 50 123 4567 or 00971 50 123 4567.
    validPhone() {
      const phone = this.order.phone.replaceAll(' ', '').replaceAll('-', '');

      return /^(\+971|00971|0)5[0-9]{8}$/.test(phone);
    },

    nameInvalid() {
      if (this.order.name === '') {
        return false;
      }

      return !this.validName;
    },

    phoneInvalid() {
      if (this.order.phone === '') {
        return false;
      }

      return !this.validPhone;
    },

    canCheckout() {
      if (this.cartItemCount === 0) {
        return false;
      }

      if (!this.validName) {
        return false;
      }

      return this.validPhone;
    },

    cartItemCount() {
      return this.cart.length;
    },

    // Match one literal query against the searchable class details.
    filteredLessons() {
      let matches = [];
      let query = this.searchQuery.toLowerCase();

      for (let i = 0; i < this.lessons.length; i++) {
        let lesson = this.lessons[i];
        let matched = false;

        if (lesson.subject.toLowerCase().indexOf(query) > -1) {
          matched = true;
        }

        if (lesson.location.toLowerCase().indexOf(query) > -1) {
          matched = true;
        }

        if (('' + lesson.price).indexOf(query) > -1) {
          matched = true;
        }

        if (('' + this.spacesLeft(lesson)).indexOf(query) > -1) {
          matched = true;
        }

        if (matched) {
          matches.push(lesson);
        }
      }

      return matches;
    },

    // Sort display copies without changing the original class list.
    sortedLessons() {
      let displayedLessons = [];

      for (let i = 0; i < this.filteredLessons.length; i++) {
        let lesson = this.filteredLessons[i];

        displayedLessons.push({
          id: lesson.id,
          subject: lesson.subject,
          location: lesson.location,
          price: lesson.price,
          spaces: lesson.spaces,
          remainingSpaces: this.spacesLeft(lesson),
          image: lesson.image,
          imageAlt: lesson.imageAlt
        });
      }

      if (this.sortBy === '') {
        return displayedLessons;
      }

      let sortBy = this.sortBy;
      let sortOrder = this.sortOrder;

      function compare(a, b) {
        let first = a.subject;
        let second = b.subject;

        if (sortBy === 'location') {
          first = a.location;
          second = b.location;
        }

        if (sortBy === 'price') {
          first = a.price;
          second = b.price;
        }

        if (sortBy === 'spaces') {
          first = a.remainingSpaces;
          second = b.remainingSpaces;
        }

        if (first > second) {
          if (sortOrder === 'ascending') {
            return 1;
          }

          return -1;
        }

        if (first < second) {
          if (sortOrder === 'ascending') {
            return -1;
          }

          return 1;
        }

        return 0;
      }

      return displayedLessons.sort(compare);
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
