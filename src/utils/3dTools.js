"use strict";

let lastClickModel={};
let theModel;
/**
 *
 * @param object 所有模型组件
 */
export const formatModel = function (object) {
  //遍历object所有子节点
  object.traverse((child) => {

    if (child.isMesh) {

      let nameArr = child.name.split("_");

      //抽屉/柜子的tagId
      let key;
      let type = "";

      //以"_"命名的模型?
      if (nameArr.length > 1) {
        key = nameArr[0] + "_" + nameArr[1];

        //抽屉？柜子？
        if (nameArr[2] && (nameArr[2] === "drawer" || nameArr[2] === "door")) {
          type = nameArr[2];
        }
      } else {
        key = child.name;
      }

      //蓝色和红色初始化隐藏
      if (child.name.indexOf("show") > -1 || child.name.indexOf("alarm") > -1) {
        child.visible = false;
      }

      //状态灯展示
      lightAnimation(child,'off');

      //新增自定义属性标识当前配件你或者载体的类型;值为："drawer"/"door"/""
      child["curType"] = type;
      //新增自定义属性标识当前model的父模型名称
      child["parentName"] = key;

      //有父节点？
      if (this.newModel.hasOwnProperty(key)) {
       theModel[key].children.push(child);
      } else {
       theModel[key] = child;

      }
    }
  });
};

/**
 *
 * @param event
 */
export const getClickModel = function (event) {
  event.stopPropagation();

  let _this = this;

  let curClickObject = {};
  let mouse = new THREE.Vector2();
  let raycaster = new THREE.Raycaster();
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = (event.clientY / window.innerHeight) * 2 - 1;
  raycaster.setFromCamera(mouse, _this.camera);
  let intersects = raycaster.intersectObjects(_this.scene.children);
  let canvas = document.getElementById("container");
  let x = ((event.clientX - canvas.getBoundingClientRect().left) / canvas.offsetWidth) * 2 - 1;
  let y = -((event.clientY - canvas.getBoundingClientRect().top) / canvas.offsetHeight) * 2 + 1; // 标准设备纵坐标
  let standardVector = new THREE.Vector3(x, y, 1);
  let worldVector = standardVector.unproject(_this.camera);
  let ray = worldVector.sub(_this.camera.position).normalize();
  let rayCaster = new THREE.Raycaster(_this.camera.position, ray);
  intersects = rayCaster.intersectObjects(_this.scene.children, true);

  if (intersects.length > 0) {
    curClickObject = intersects[0].object;
  }

  return curClickObject;
};


/**
 * 抽屉 动作: 打开/关闭;柜门需要自定义
 * @param vectorObj 当前点击模型所在载体
 */
export const drawerOrDoorAnimation = function (vectorObj) {

  if (vectorObj.curType === "drawer") {
    //打开
    if (vectorObj.position.z === 0) {
      TweenAnimationDrawer(vectorObj, 30);

      //所有子配件也需要设置
      vectorObj.children.forEach((item) => {

        //把手旋转
        if (item.name.indexOf("handle") > 0) {
        }

        //报警不展示
        if (item.name.indexOf("alarm") > 0) {
          item.visible = false;
        } else {
          item.visible = true;
        }

        //状态灯
        this.lightAnimation(item, "on");

        item.position.z = 30;
      });

    } else {//关闭
      vectorObj.position.z = 0;

      //所有子配件也需要设置
      vectorObj.children.forEach((item) => {
        TweenAnimationDrawer(vectorObj, 0);

        //把手复位
        if (item.name.indexOf("handle") > 0) {
        }

        //点击态[篮框]隐藏
        if (item.name.indexOf("show") > 0 || item.name.indexOf("alarm") > 0) {
          item.visible = false;
        } else {
          item.visible = true;
        }

        //状态灯
        this.lightAnimation(item, "off");

      });
    }
  }
  // else if (vectorObj.curType === "door") {
  //
  //   //这里需要定制每个开门的位置
  //   if (vectorObj.rotation.y === 0) {
  //     vectorObj.rotateY(Math.PI * (-0.5));
  //     vectorObj.position.x = -88;
  //     vectorObj.position.z = -275;
  //   } else {
  //     vectorObj.rotateY(Math.PI * (0.5));
  //     vectorObj.position.x = 0;
  //     vectorObj.position.z = 0;
  //   }
  //
  // }
};

/**
 * 复位抽屉/柜门
 */
export const resetVector= function () {
  //上次点击载体-抽屉/柜门
  let lastType = lastClickModel.curType;
  let lastClickModelParent =theModel[lastClickModel.parentName];

  if (lastType && lastType === "drawer") {
    TweenAnimationDrawer(lastClickModelParent, 0);

    //所有子配件也需要设置
    lastClickModelParent.children.forEach((item) => {
      item.position.z = 0;

      //点击态[篮框]隐藏
      if (item.name.indexOf("show") > 0 || item.name.indexOf("alarm") > 0) {
        item.visible = false;
      } else {
        item.visible = true;
      }

      //状态灯展示
      lightAnimation(item,'off');

    });
  }
}

/**
 * 打开抽屉/柜门
 * @param vectorObj  当前点击模型所在载体
 * @param curType  当前点击模型所在载体类型：'drawer'/'door'
 */
export const openDrawer= function (vectorObj, curType) {
  if (vectorObj.curType === "drawer") {
    TweenAnimationDrawer(vectorObj, 30);

    //所有子配件也需要设置
    vectorObj.children.forEach((item) => {

      //报警不展示
      if (item.name.indexOf("alarm") > 0) {
        item.visible = false;
      } else {
        item.visible = true;
      }
      item.position.z = 30;
    });
  }
}

/**
 *
 * @param theModel 格式化后的model结构
 * @param object 当前点击的model
 * @constructor
 */
export const MoveDrawerOrDoor =function(object) {
  let _this = this;

  //当前点击物体所在载体-抽屉/柜门
  let vector =theModel[object.parentName];
  let curType = object.curType;

  //上次点击载体
  let lastClickModelParent =theModel[lastClickModel.parentName];

  //step1:判断之前是否点击过抽屉/柜门
  if (!lastClickModelParent) {
    //step2-1：执行动作
    drawerOrDoorAnimation(vector, curType);
  } else {
    //抽屉复位
    resetVector();
    //step2-2：执行动作
    drawerOrDoorAnimation(vector, curType);
  }

  lastClickModel = object;
}

/**
 * 抽屉动画
 * @param mesh 当前点击对象
 * @param len 抽屉抽出长度
 * @returns {*}
 * @constructor
 */
export const TweenAnimationDrawer= function (mesh, len) {
  return new TWEEN.Tween(mesh.position).to({
    z: len
  }, 500)
    .easing(TWEEN.Easing.Linear.None).start().onUpdate(this.updateTest);
}
/**
 * 状态灯展示与隐藏
 * @param mesh
 * @param status 抽屉的开关状态；'on'-开：绿灯亮，红灯灭；'off'-关：红灯亮，绿灯灭
 */
export const lightAnimation=function (mesh, status) {
  let lightType = mesh.name.split("_")[2];
  let handle = {
    "greenOn": function (status) {
      mesh.visible = status === "on" ? true : false;
    },
    "greenOff": function (status) {
      mesh.visible = status === "off" ? true : false;
    },
    "redOn": function (status) {
      mesh.visible = status === "off" ? true : false;
    },
    "redOff": function (status) {
      mesh.visible = status === "on" ? true : false;
    }
  };
  if(handle[lightType]){
    return handle[lightType](status);
  }

}
