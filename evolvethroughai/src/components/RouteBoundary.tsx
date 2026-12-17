import { Component, type ReactNode } from 'react';
/** Recover from a failed route download rather than leaving an empty screen. */
export class RouteBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state = {failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed ? <div role="alert" style={{minHeight:'100svh',background:'#18191c',color:'#edf3fc',padding:'32px'}}><p>This page could not load. Check your connection and try again.</p><button className="button primary" onClick={()=>location.reload()}>Reload website</button></div> : this.props.children;}
}
