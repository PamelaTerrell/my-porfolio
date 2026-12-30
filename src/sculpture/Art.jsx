import React,{lazy,Suspense} from "react";
import Signature from "../signature/Signature";
import Emergence from "./Emergence";
import "./art.css";

const Studies=lazy(()=>import("./Studies"));
function Piece(){
  return <figure className="signaturePiece">
    <Emergence kinetic/>
    <figcaption><a href="/art/studies" aria-label="Emergence No. 01, view the sculpture studies">Emergence No. 01 <span aria-hidden="true">↗</span></a></figcaption>
  </figure>;
}
export default function Art(){
  return location.pathname.split("/")[2]==="studies"?
    <Suspense fallback={<div role="status">Opening the studies…</div>}><Studies/></Suspense>:
    <Signature Piece={Piece}/>;
}
