let webstore = new Vue({
  el: '#app',

  // Shared page, cart and checkout state.
  data: {
    siteName: 'perch',
    // Express API hosted on Render.
    apiUrl: 'https://m01038894-after-school.onrender.com',
    showCheckout: false,
    submitted: false,
    ordering: false,
    cart: [],
    lessons: [],
    teachers: [],
    selectedTeacher: '',
    teacherLessons: null,
    searchResults: null,
    sortBy: '',
    sortOrder: 'ascending',
    searchQuery: '',
    order: { name: '', phone: '' }
  },

  // Fetch the class and teacher lists from the Express server when the Vue app is created.
  created: function() {
    fetch(this.apiUrl + '/lessons').then(function(response) {
      response.json().then(function(json) {
        webstore.lessons = json;
      });
    });

    fetch(this.apiUrl + '/teachers').then(function(response) {
      response.json().then(function(json) {
        webstore.teachers = json;
      });
    });
  },

  // Actions triggered by the page controls.
  methods: {

    // Ask the Express server for the classes matching the search text.
    searchLessons() {
      let query = this.searchQuery;

      if (query === '') {
        this.searchResults = null;
      } else {
        fetch(this.apiUrl + '/search?q=' + encodeURIComponent(query)).then(function(response) {
          response.json().then(function(json) {
            // Ignore a reply for search text that has since changed.
            if (webstore.searchQuery === query) {
              webstore.searchResults = json;
            }
          });
        });
      }
    },

    // Ask the Express server for the classes taught by the chosen teacher.
    filterByTeacher() {
      let teacher = this.selectedTeacher;

      if (teacher === '') {
        this.teacherLessons = null;
      } else {
        fetch(this.apiUrl + '/teachers/' + teacher + '/lessons').then(function(response) {
          response.json().then(function(json) {
            // Ignore a reply for a teacher who is no longer selected.
            if (webstore.selectedTeacher === teacher) {
              webstore.teacherLessons = json;
            }
          });
        });
      }
    },

    // Find the full name of the teacher for a class.
    teacherName(lesson) {
      for (let i = 0; i < this.teachers.length; i++) {
        if (this.teachers[i].teacherId === lesson.teacherId) {
          return this.teachers[i].firstName + ' ' + this.teachers[i].lastName;
        }
      }

      return '';
    },

    // Check if a class is in the results (null means no filter).
    inResults(results, id) {
      if (results === null) {
        return true;
      }

      for (let i = 0; i < results.length; i++) {
        if (results[i]._id === id) {
          return true;
        }
      }

      return false;
    },

    // Image URL on the Express server.
    lessonImage(imageName) {
      return this.apiUrl + '/images/' + imageName;
    },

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

    // Subtract the selected quantity from the class spaces.
    spacesLeft(lesson) {
      return lesson.space - this.cartCount(lesson._id);
    },

    canAddToCart(lesson) {
      if (this.ordering) {
        return false;
      }

      return this.spacesLeft(lesson) > 0;
    },

    // Store one class ID for each selection.
    addToCart(lesson) {
      if (this.canAddToCart(lesson)) {
        this.cart.push(lesson._id);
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

      // Go back to the classes when the last selection is removed.
      if (this.cart.length === 0) {
        this.showCheckout = false;
      }
    },

    // Save the order with POST, then update the class spaces.
    placeOrder() {
      if (this.canCheckout) {
        let order = {
          name: this.order.name,
          phone: this.order.phone,
          lessonIDs: this.cart,
          spaces: this.cart.length
        };

        // Stop a second click while the order is being saved.
        this.ordering = true;

        fetch(this.apiUrl + '/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(order)
        }).then(function(response) {
          // Only update spaces and confirm when the server saved the order.
          if (response.ok) {
            response.json().then(function(json) {
              if (json.insertedId) {
                webstore.updateSpaces();
              }

              webstore.ordering = false;
            });
          } else {
            webstore.ordering = false;
          }
        });
      }
    },

    // Send the new number of spaces for each ordered class with PUT.
    updateSpaces() {
      for (let i = 0; i < this.lessons.length; i++) {
        let lesson = this.lessons[i];
        let count = this.cartCount(lesson._id);

        if (count > 0) {
          lesson.space = lesson.space - count;

          fetch(this.apiUrl + '/lessons/' + lesson._id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ space: lesson.space })
          });
        }
      }

      this.cart = [];
      this.submitted = true;
    }
  },

  // Values calculated from the current state.
  computed: {

    // Name must be letters only.
    validName() {
      return /^[A-Za-z]+$/.test(this.order.name);
    },

    // Phone must be numbers only.
    validPhone() {
      return /^[0-9]+$/.test(this.order.phone);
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
      if (this.ordering) {
        return false;
      }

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

    // Keep the classes returned by the search and teacher requests.
    activeLessons() {
      let matches = [];

      for (let i = 0; i < this.lessons.length; i++) {
        let lesson = this.lessons[i];

        if (this.inResults(this.searchResults, lesson._id) && this.inResults(this.teacherLessons, lesson._id)) {
          matches.push(lesson);
        }
      }

      return matches;
    },

    // Sort a copy so the original order is kept.
    sortedLessons() {
      let displayedLessons = [];

      for (let i = 0; i < this.activeLessons.length; i++) {
        let lesson = this.activeLessons[i];

        displayedLessons.push({
          _id: lesson._id,
          topic: lesson.topic,
          location: lesson.location,
          price: lesson.price,
          space: lesson.space,
          teacherId: lesson.teacherId,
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
        let first = a.topic;
        let second = b.topic;

        if (sortBy === 'location') {
          first = a.location;
          second = b.location;
        }

        if (sortBy === 'price') {
          first = a.price;
          second = b.price;
        }

        if (sortBy === 'space') {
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
        let quantity = this.cartCount(lesson._id);

        if (quantity > 0) {
          items.push({
            _id: lesson._id,
            topic: lesson.topic,
            location: lesson.location,
            price: lesson.price,
            space: lesson.space,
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
        total = total + this.lessons[i].price * this.cartCount(this.lessons[i]._id);
      }

      return total;
    }
  }
});
