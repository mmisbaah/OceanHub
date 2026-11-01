const routes=[];
function walk(path){if(path.length===5){routes.push(path);return;}const last=path.at(-1),x=last%4,y=Math.floor(last/4);for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){const nx=x+dx,ny=y+dy,n=ny*4+nx;if(nx>=0&&nx<4&&ny>=0&&ny<4&&!path.includes(n))walk([...path,n]);}}
for(let start=0;start<16;start++)walk([start]);
export function treasureRoute(m){return routes[(m.grade-1)*20+m.number-1];}
export function turtleObstacles(m,now,calm){
  const index=(m.grade-1)*20+m.number-1;
  // A left-hand refuge remains reachable in every authored route, including calm mode.
  return [0,1,2].map(i=>({x:calm?38+(index*7+i*17)%45:50+Math.sin(now*(.00035+m.grade*.00004+i*.00012)+index*.61+i)*25,y:39+i*19+(index*(i+3)%7)}));
}
