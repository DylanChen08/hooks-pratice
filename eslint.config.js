import vue from "eslint-plugin-vue";

export default [
  {
    ignores: ["dist", "coverage", "node_modules"]
  },
  ...vue.configs["flat/recommended"],
  {
    files: ["**/*.{ts,vue}"],
    rules: {
      "vue/multi-word-component-names": "off"
    }
  }
];
