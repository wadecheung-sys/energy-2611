
import Vue from 'vue';
import Vuex from 'vuex';
import app from './modules/app'
import user from './modules/user'
import tagsView from './modules/tagsView'
import permission from './modules/permission'
import modelType from './modules/modelType'
import getters from './getters'
Vue.use(Vuex);
const store = new Vuex.Store({
  modules: {
    app,
    user,
    tagsView,
    permission,
    modelType
  },
  getters
});

export default store;
