const { createApp } = Vue;

const myApp = createApp({
  data() {
    return {
      siteName: 'perch'
    };
  }
});

myApp.mount('#app');
