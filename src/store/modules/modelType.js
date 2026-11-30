//获取当前模块

const modelType = {
  state: {
    modelType: {}
  },
  mutations: {
    GET_MODEL_TYPE: (state, routers) => {
      state.modelType = routers;
    },
    SET_MODEL_TYPE: (state, routers) => {
      state.modelType = routers;
    },
  },
  actions: {
    ModelTypes({ commit }, allType) {
      commit('GET_MODEL_TYPE', allType)
    },
    getModelTypes({ commit }, allType) {
      commit('SET_MODEL_TYPE', allType)
    },
  }
}



export default modelType
