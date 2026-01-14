<script setup>
import { ref, onMounted } from "vue";
import * as monaco from "monaco-editor";
import { RandomMap, DebouncedAutoSave } from "./utils/index";
const mapList = new RandomMap({ row: 10, col: 10 });
let startNode = null;
let endNode = null;
const emptyList = [];
mapList.forEach((row, rowIndex) => {
  row.forEach((item, itemIndex) => {
    if (item === 0) {
      if (!startNode) {
        startNode = [rowIndex, itemIndex];
      } else {
        emptyList.push([rowIndex, itemIndex]);
      }
    }
  });
});
const randInt = Math.floor(Math.random() * emptyList.length) + 1;
endNode = emptyList[randInt];
const currentNode = ref([startNode[0], startNode[1]]);

function canMove(direction) {
  switch (direction) {
    case "left":
      return mapList[currentNode.value[0]][currentNode.value[1] - 1] === 0;
    case "right":
      return mapList[currentNode.value[0]][currentNode.value[1] + 1] === 0;
    case "up":
      return mapList[currentNode.value[0] - 1][currentNode.value[1]] === 0;
    case "down":
      return mapList[currentNode.value[0] + 1][currentNode.value[1]] === 0;
    default:
      return false;
  }
}
function move(direction) {
  switch (direction) {
    case "left":
      if (canMove(direction)) {
        currentNode.value = [currentNode.value[0], currentNode.value[1] - 1];
      }
      break;
    case "right":
      if (canMove(direction)) {
        currentNode.value = [currentNode.value[0], currentNode.value[1] + 1];
      }
      break;
    case "up":
      if (canMove(direction)) {
        currentNode.value = [currentNode.value[0] - 1, currentNode.value[1]];
      }
      break;
    case "down":
      if (canMove(direction)) {
        currentNode.value = [currentNode.value[0] + 1, currentNode.value[1]];
      }
      break;
    default:
      break;
  }
}
function getCurrent() {
  return currentNode.value;
}
function getTexture() {
  return endNode;
}

const obj = { canMove, move, getCurrent, getTexture };

function runCode() {
  window.eval(editor.getValue());
  currentNode.value = [startNode[0], startNode[1]];
  window.run(obj);
}

let editor = null;
const initEditor = () => {
  // 初始化编辑器，确保dom已经渲染
  const code =
    localStorage.getItem("code") ||
    `/**
 * @param {object} util
 * @param {function('left'|'right'|'up'|'down')} util.move(direction)
 * @param {function('left'|'right'|'up'|'down')} util.canMove(direction)
 * @param {function():Array} util.getCurrent()
 * @param {function():Array} util.getTexture()
 */
function run(util) {
  const list = []
  const end = util.getTexture()
  const forwardStep = (to) => {
    list.push({
      left: util.canMove('left') ? 0 : 1,
      up: util.canMove('up') ? 0 : 1,
      right: util.canMove('right') ? 0 : 1,
      down: util.canMove('down') ? 0 : 1,
      position: util.getCurrent(),
      backDirection:''
    })
    if (to ==='left') {
      list[list.length-1].right = 1
      list[list.length-1].backDirection = 'right'
    } else if (to ==='up') {
     list[list.length-1].down = 1
      list[list.length-1].backDirection = 'down'
    } else if (to ==='right') {
      list[list.length-1].left = 1
      list[list.length-1].backDirection = 'left'
    } else if (to ==='down') {
      list[list.length-1].up = 1
      list[list.length-1].backDirection = 'up'
    } 
  }
  forwardStep()
  const back = () => {
    const popNode = list.pop()
    util.move(popNode.backDirection)
    const lastNode = list[list.length - 1]
    if (!lastNode.left && !lastNode.up && !lastNode.right && !lastNode.down) {
      setTimeout(() => {
        back()
      }, 100);
    }
  }

  // 前进
  const forward = () => {
    const lastNode = list[list.length - 1]
    if (!lastNode.left) {
      util.move('left')
      lastNode.left = 1
      forwardStep('left')
    } else if (!lastNode.up) {
      util.move('up')
      lastNode.up = 1
      forwardStep('up')
    } else if (!lastNode.right) {
      util.move('right')
      lastNode.right = 1
      forwardStep('right')
    } else if (!lastNode.down) {
      util.move('down')
      lastNode.down = 1
      forwardStep('down')
    } else {
      // back
      back()
    }
    const newLastNode = list[list.length - 1]
    if(newLastNode.position[0] === end[0] && newLastNode.position[1] === end[1]){
      return
    }
    setTimeout(() => {
      forward()
     }, 100);
  }
  forward()
}
  `;
  editor = monaco.editor.create(document.getElementById("codeEditBox"), {
    value: code, //编辑器初始显示文字
    language: "javascript", //语言支持自行查阅demo
    theme: "vs-light", //官方自带三种主题vs, hc-black, or vs-dark
    selectOnLineNumbers: true, //显示行号
    roundedSelection: false,
    readOnly: false, // 只读
    cursorStyle: "line", //光标样式
    automaticLayout: false, //自动布局
    glyphMargin: true, //字形边缘
    useTabStops: false,
    fontSize: 14, //字体大小
    autoIndent: true, //自动布局
    quickSuggestionsDelay: 100, //代码提示延时
    automaticLayout: true, //自适应,
  });
  new DebouncedAutoSave(editor, 2000);
};
onMounted(() => {
  initEditor();
});
</script>

<template>
  <div class="container">
    <div class="map">
      <div class="map-row" v-for="(row, rowIndex) in mapList">
        <div class="block" v-for="(i, index) in row" :class="{ wall: i == 1 }">
          <div
            class="start"
            v-if="
              startNode && startNode[0] == rowIndex && startNode[1] == index
            "
          >
            起点
          </div>
          <div
            class="start"
            v-if="endNode && endNode[0] == rowIndex && endNode[1] == index"
          >
            终点
          </div>
          <div
            class="current"
            v-if="
              currentNode &&
              currentNode[0] == rowIndex &&
              currentNode[1] == index
            "
          >
            人
          </div>
        </div>
      </div>

      <button @click="runCode">执行</button>
    </div>
    <div id="codeEditBox" class="codeEditBox"></div>
  </div>
</template>

<style scoped>
.container {
  width: 100%;
  height: 100%;
  display: flex;
}
.container > div {
  width: 50%;
  border-left: 1px solid gainsboro;
}
.codeEditBox {
  width: 100%;
  height: 100vh;
}
.map {
  /* display: none; */
}
.map-row {
  display: flex;
}
.block {
  width: 30px;
  height: 30px;
  /* border: 1px solid #000; */
  position: relative;
}
.wall {
  background-color: #000;
}
.start {
  width: 30px;
  height: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 12px;
  color: dodgerblue;
}
.current {
  position: absolute;
  top: 0;
  left: 0;
  width: 30px;
  height: 30px;
  border-radius: 15px;
  background: greenyellow;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 12px;
}
</style>
