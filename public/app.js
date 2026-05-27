import Student from "./student.js";

export default class App {
  constructor() {
    this._onClick = this._onClick.bind(this);

    let button = document.querySelector("#button");
    button.addEventListener("click", this._onClick);
  }

  _onClick(event) {

  }

}