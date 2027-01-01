import React from "react";

// Two hand-drawn silhouettes. The dotted paths share the geometry of the fine lines.
export default function Constellation() {
  return (
    <svg className="lifeCat" viewBox="0 0 400 320" aria-hidden="true" fill="none">
      <defs>
        <path id="lifeCatLine" d="M185 260 C144 239 161 184 194 153 Q214 133 211 108 Q196 98 196 76 L192 44 L216 64 Q224 61 231 62 L250 43 L248 71 Q258 80 257 91 L273 100 Q269 115 251 117 Q238 118 245 143 Q254 164 244 187 L243 246 Q263 249 258 260 L185 260 C101 272 55 216 89 168 C110 139 151 158 137 183 C132 193 119 187 123 178 C112 167 95 185 100 204 Q109 239 173 231" />
        <path id="lifeDogLine" d="M218 260 Q208 249 231 245 L229 194 Q218 175 229 153 Q209 155 205 131 L232 123 Q240 90 275 93 Q307 95 304 135 Q301 153 322 179 Q345 207 332 238 Q365 223 359 192 Q357 177 368 187 Q392 234 327 254 Q319 260 310 260 Z" />
        <path id="lifeCatArc" d="M88 258 C-12 224 176 70 326 74 C445 78 193 295 88 258Z" />
        <radialGradient id="lifeGlow">
          <stop stopColor="#6be7d9" stopOpacity=".15" />
          <stop offset="1" stopColor="#6be7d9" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="202" cy="161" r="156" fill="url(#lifeGlow)" />
      <g stroke="#8dece1" strokeLinecap="round">
        <use href="#lifeCatArc" opacity=".23" strokeWidth=".7" />
        <use href="#lifeCatArc" opacity=".48" strokeDasharray=".1 12" strokeWidth="2" />
        <use href="#lifeDogLine" opacity=".4" />
        <use href="#lifeDogLine" strokeDasharray=".1 3.3" strokeWidth="1.9" />
        <path d="M276 105 Q263 118 268 143 Q275 167 291 145 Q304 115 276 105 M230 153 Q247 153 252 142 M250 191 L249 246 Q262 250 259 260 M262 260 Q255 250 277 244 Q255 202 282 197 Q313 193 310 229 M231 245 Q243 245 242 260" opacity=".75" />
        <path d="M205 131 L250 118 L275 93 L291 145 L229 153 L250 191 L291 145 L322 179 L282 197 L250 191 L231 245 M277 244 L332 238 L282 197 L310 260 M332 238 L368 187" opacity=".28" />
        <path d="M112 269 Q212 273 338 268 M167 276 H281" opacity=".32" />
        <g transform="translate(-25 57) scale(.78)">
        <use href="#lifeCatLine" opacity=".38" />
        <use href="#lifeCatLine" strokeDasharray=".1 4" strokeWidth="2.2" />
        <path d="M181 246 Q221 223 208 194 Q194 170 175 197 M207 230 L225 252 M225 260 Q226 251 217 249 M231 259 L229 185 M201 76 L198 56 L211 69 M253 104 L283 111 M252 108 L276 119" opacity=".7" />
        <path d="M185 260 L208 194 L194 153 L244 187 L208 194 L243 246 M194 153 L245 143 L211 108 L248 71 L216 64 L211 108 L251 117 M89 168 L100 204 L137 183" opacity=".26" />
        </g>
      </g>
      <g fill="#ffdf9e">
        <path d="M198 48 Q200 66 214 68 Q200 70 198 88 Q196 70 182 68 Q196 66 198 48 M203 131 L215 128 Q215 136 207 139 Z" />
        <circle cx="250" cy="118" r="3.3" />
        {[[275,93],[291,145],[229,153],[250,191],[322,179],[282,197],[332,238],[277,244],[368,187]].map(([x,y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle r="5" opacity=".09" />
            <circle r="1.8" />
          </g>
        ))}
        <g transform="translate(-25 57) scale(.78)">
        <path d="M240 88 Q245 90 250 84 Q248 96 240 88" />
        {[[89,168],[137,183],[185,260],[208,194],[194,153],[244,187],[211,108],[216,64],[251,117],[243,246]].map(([x,y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle r="6" opacity=".09" />
            <circle r="2.1" />
          </g>
        ))}
        </g>
      </g>
      <use className="lifeOrbit" href="#lifeCatArc" stroke="#ffe6b3" strokeWidth="3" strokeLinecap="round" strokeDasharray=".1 33" />
    </svg>
  );
}
