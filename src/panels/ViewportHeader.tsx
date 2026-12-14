import { runCmd } from "../edit/meshOps";
import { useShallow } from "zustand/react/shallow";
import { Icon } from "./Icon";
import {
  applyFeatureAlign,
  cancelFeatureAlign,
  clearFeaturePicks,
  enterEditMode,
  exitEditMode,
  featureAlignReady,
  removeFeaturePick,
  setFeatureAlignConstraint,
} from "../state/actions";
import { useStore, type FeatureConstraint } from "../state/store";

const ALIGN_OPTS: { id: FeatureConstraint; label: string }[] = [
  { id: "concentric", label: "圆同心" },
  { id: "collinear", label: "点共线" },
  { id: "parallel", label: "线平行" },
  { id: "axisAlign", label: "轴对齐" },
];

export function ViewportHeader() {
  const st = useStore(useShallow((s) => ({
    robot: s.robot, mode: s.mode, selectionMode: s.meshStats?.mode, featureAlign: s.featureAlign,
    proportional: s.proportional, gizmo: s.gizmo,
  })));
  const robot = st.robot;
  if (!robot) return null;
  const smode = st.selectionMode ?? "vert";
  const fa = st.featureAlign;
  return (
    <div className="vp-header">
      <div className="seg">
        <button className={st.mode === "object" ? "active" : ""} onClick={() => st.mode === "edit" && exitEditMode()} aria-pressed={st.mode === "object"} title="对象模式 (Tab)">
          对象
        </button>
        <button className={st.mode === "edit" ? "active" : ""} onClick={() => st.mode === "object" && enterEditMode()} aria-pressed={st.mode === "edit"} title="编辑模式 (Tab)">
          编辑
        </button>
      </div>
      {st.mode === "edit" ? (
        <>
          <div className="seg">
            {(["vert", "edge", "face"] as const).map((m, i) => (
              <button
                key={m}
                className={smode === m ? "active" : ""}
                aria-pressed={smode === m}
                title={`${["顶点", "边", "面"][i]}选择模式 (${i + 1})`}
                onClick={() => runCmd({ op: "set_select_mode", mode: m }, { label: "选择模式", noAdjust: true })}
              >
                {["点", "边", "面"][i]}
              </button>
            ))}
          </div>
          <div className="seg">
            <button
              className={st.proportional.enabled ? "active" : ""}
              aria-pressed={st.proportional.enabled}
              title="比例编辑 (O)"
              onClick={() => useStore.setState({ proportional: { ...st.proportional, enabled: !st.proportional.enabled } })}
            >
              <Icon name="circle" /> 比例编辑
            </button>
          </div>
        </>
      ) : fa ? (
        <>
          <div className="seg">
            <span className="dim" style={{ padding: "0 6px" }}>
              特征对齐
            </span>
            {ALIGN_OPTS.map((o) => (
              <button key={o.id} className={fa.constraint === o.id ? "active" : ""} onClick={() => setFeatureAlignConstraint(o.id)} title={o.label}>
                {o.label}
              </button>
            ))}
          </div>
          {fa.picks.some(Boolean) && (
            <div className="seg" role="group" aria-label="已选特征">
              {fa.picks.map((pick, i) =>
                pick ? (
                  <button
                    key={i}
                    className="pick-chip"
                    onClick={() => removeFeaturePick(i)}
                    title={`点击取消选择${fa.constraint === "axisAlign" ? "目标特征" : i === 0 ? "移动特征" : "参考特征"}：${pick.link} (${pick.label})`}
                  >
                    <span className="pick-dot" style={{ background: i === 0 ? "#ff6b3d" : "#3dbbff" }} />
                    <span className="pick-label">
                      {fa.constraint === "axisAlign" ? "特征" : i === 0 ? "移动" : "参考"}: {pick.label}
                    </span>
                    <span className="pick-x" aria-hidden="true">×</span>
                  </button>
                ) : null,
              )}
              {fa.picks.filter(Boolean).length > 1 && (
                <button onClick={clearFeaturePicks} title="清空所有已选特征">
                  清空
                </button>
              )}
            </div>
          )}
          <div className="seg">
            <button onClick={() => removeFeaturePick()} disabled={!fa.picks.some(Boolean)} title="取消选择上一个特征 (Esc / Backspace)">
              取消选择
            </button>
            <button onClick={applyFeatureAlign} disabled={!featureAlignReady(fa)} title="应用特征对齐 (Enter)">
              应用
            </button>
            <button onClick={() => cancelFeatureAlign()} title="退出特征对齐模式">
              退出
            </button>
          </div>
        </>
      ) : (
        <div className="seg" role="group" aria-label="关节原点操纵器">
          {(["translate", "rotate", "none"] as const).map((g) => (
            <button key={g} className={st.gizmo === g ? "active" : ""} aria-pressed={st.gizmo === g} onClick={() => useStore.setState({ gizmo: g })} title="关节原点操纵器 (G / R / Esc)">
              {g === "translate" ? <><Icon name="move" /> 移动</> : g === "rotate" ? <><Icon name="rotate" /> 旋转</> : "隐藏操纵器"}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
