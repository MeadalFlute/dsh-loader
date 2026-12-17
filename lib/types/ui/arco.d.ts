import '@arco-design/web-react/es/_util/react-19-adapter.js';
/** 附属插件共享同一套 Arco 组件、上下文与类型，避免与 loader 原有控件重名。 */
export * as Arco from '@arco-design/web-react/es/index.js';
/** 随 loader 生命周期安装共享样式，并同步宿主已解析的深浅主题。 */
export declare function installArco(): () => void;
