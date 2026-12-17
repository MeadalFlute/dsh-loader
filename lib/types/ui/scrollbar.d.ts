import * as React from 'react';
/** 使用 Arco 主题的纵向滚动容器；隐藏原生滚动条与轨道，保留拖动和键盘操作。 */
export interface ScrollbarProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}
/** 设置 maxHeight 或放入可收缩的 flex 容器，以限制内容高度。 */
export declare function Scrollbar({ children, className, ...props }: ScrollbarProps): React.ReactElement;
