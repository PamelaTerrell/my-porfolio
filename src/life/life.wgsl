// Each lane reads the old generation. Only its own next cell is writable.
@group(0) @binding(0) var<storage,read> cells: array<u32>;
@group(0) @binding(1) var<storage,read_write> outputCells: array<u32>;
@group(0) @binding(2) var<uniform> params: vec4u;
@compute @workgroup_size(8,8)
fn generation(@builtin(global_invocation_id) id:vec3u) {
 let n=i32(params.x);
 if(id.x>=params.x || id.y>=params.x){return;}
 var neighbors=0u;
 for(var j=-1;j<=1;j++){
  for(var i=-1;i<=1;i++){
   if(i==0 && j==0){continue;}
   let x=i32(id.x)+i;
   let y=i32(id.y)+j;
   if(params.y==0 && (x<0 || y<0 || x>=n || y>=n)){continue;}
   neighbors+=cells[((y+n)%n)*n+(x+n)%n];
  }
 }
 let index=id.y*params.x+id.x;
 let alive=cells[index]==1;
 let six=params.z==1 && !alive && neighbors==6;
 var result=neighbors==3 || (alive && neighbors==2) || six;
 if(params.z==2){result=!alive && neighbors==2;}
 if(params.z==3){result=alive || neighbors==3;}
 outputCells[index]=select(0u,1u,result);
}
