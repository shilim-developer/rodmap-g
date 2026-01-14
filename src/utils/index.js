class RandomMap {
  constructor(options) {
    this.row = 5;
    this.col = 5;
    Object.assign(this, options);
    this.data = [];
    this.init();
    this.create();
    return this.data;
  }
  init() {
    const { row, col, data } = this;
    let _row = row * 2 + 1;
    let _col = col * 2 + 1;
    for (let i = 0; i < _col; i++) {
      let _arr = new Array(_row).fill(1);
      data.push(_arr);
    }
    for (let i = 1; i < _col; i += 2) {
      for (let j = 1; j < data[i].length; j += 2) {
        data[i][j] = 0;
      }
    }
  }
  create() {
    const { data, row, col } = this;
    let num = row * col; // 通路数
    let acc = []; // 已访问过
    let no_acc = [...Array(num).fill(0)]; // 未访问过
    let offRow = [-1, 1, 0, 0],
      offCol = [0, 0, -1, 1],
      offs = [-row, row, -1, 1];
    let index = ~~(Math.random() * num);
    no_acc[index] = 1;
    acc.push(index);

    while (acc.length < num) {
      let ls = -1,
        offPos = -1;
      let n = 0,
        offetIndex = 0;
      // 随机寻找周围四个关联单元
      while (++n < 5) {
        offetIndex = ~~(Math.random() * 5);
        ls = offs[offetIndex] + index;
        let tpr = ((index / row) | 0) + offCol[offetIndex];
        let tpc = (index % row) + offCol[offetIndex];
        if (
          no_acc[ls] == 0 &&
          tpr >= 0 &&
          tpc >= 0 &&
          tpr <= col - 1 &&
          tpc <= row - 1
        ) {
          offPos = offetIndex;
          break;
        }
      }
      if (offPos < 0) {
        // 如果没有找到符合的位置
        // 重新在访问列表种随机选取一个位置
        index = acc[~~(Math.random() * acc.length)];
      } else {
        // 否则，找到这个位置的连接点打通
        let pos = this.indexToPos(index, row);
        let x = pos[0] + offRow[offPos];
        let y = pos[1] + offCol[offPos];
        data[x][y] = 0;
        index = ls;
        no_acc[index] = 1;
        acc.push(index);
      }
    }
  }
  indexToPos(index, c) {
    let pos = [...Array(4).fill(0)];
    pos[0] = ((index / c) | 0) * 2 + 1;
    pos[1] = (index % c) * 2 + 1;
    return pos;
  }
}

class DebouncedAutoSave {
  timeout = null;
  debounceDelay = 1500; // 默认1.5秒延迟
  editor = null;

  constructor(editor, delay = 1500) {
    this.editor = editor;
    this.debounceDelay = delay;
    this.setupContentChangeListener();
  }

  setupContentChangeListener() {
    const model = this.editor.getModel();
    if (!model) return;

    model.onDidChangeContent(() => {
      console.log('"ssss');
      this.scheduleSave();
    });
  }

  showSaveIndicator() {}

  scheduleSave() {
    // 清除现有定时器
    if (this.timeout) {
      clearTimeout(this.timeout);
    }

    // 显示"正在输入..."状态
    this.showSaveIndicator("正在输入...", "typing");

    // 安排新的保存
    this.timeout = setTimeout(async () => {
      this.showSaveIndicator("正在保存...", "saving");
      localStorage.setItem("code", this.editor.getValue());
      this.showSaveIndicator(
        success ? "已保存" : "保存失败",
        success ? "success" : "error"
      );
    }, this.debounceDelay);
  }
}

export { RandomMap, DebouncedAutoSave };
