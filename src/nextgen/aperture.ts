import { BoxGeometry, InstancedMesh, ShaderMaterial } from 'three';

// Local X runs from the inner polished tip to the outer edge. Each of the
// sixty blades keeps its identity when the dial separates into two rails.
export function aperture() {
  const material = new ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      dial: { value: 0 },
      open: { value: 0 },
      split: { value: 0 },
      flash: { value: 0 },
    },
    vertexShader: `
      uniform float time,dial,open,split,flash;
      varying vec3 local;
      varying vec3 normalView;
      varying float light;
      varying float depth;
      const float TAU=6.2831853;
      void main(){
        float id=float(gl_InstanceID);
        float u=id/60.;
        float side=mod(id,2.)*2.-1.;
        float f=floor(id/2.)/29.;
        float a=u*TAU+.11*sin(time*.29)*(1.-dial)+open*.85;
        float beat=.5+.5*cos(a*3.-time*.76);
        float major=1.-step(.5,mod(id,5.));
        local=position+vec3(.5);
        float r=mix(.98+beat*.09+open*.38,1.52-.14*major,dial)+flash*.08;
        float len=mix(3.5,.68+.25*major,dial);
        vec3 radial=vec3(cos(a),sin(a),0.);
        vec3 tangent=vec3(-sin(a),cos(a),0.);
        float twist=.52+.36*beat+.65*open-.47*dial;
        vec3 across=tangent*cos(twist)+vec3(0.,0.,sin(twist));
        vec3 along=normalize(radial+tangent*(.45*(1.-dial)));
        vec3 pos=radial*r+along*local.x*len+across*position.y*(r+local.x*len)*.112
                +cross(along,across)*position.z*.085;
        pos.z+=sin(2.*a+time*.45)*.16+.42*open;
        vec3 norm=normal.x*along+normal.y*across+normal.z*cross(along,across);

        float arc=f*5.7+.65*sin(time*.21)+side*1.3;
        vec3 axis=normalize(vec3(cos(arc),sin(arc),.24));
        vec3 rib=vec3(-sin(arc),cos(arc),0.);
        vec3 rail=vec3((f-.5)*8.,side*(1.14+.56*sin(f*6.+time*.31)),.72*sin(arc)-.7);
        rail+=axis*position.x*1.95+rib*position.y*.18+cross(axis,rib)*position.z*.135;
        float unfold=smoothstep(f*.28,f*.28+.72,split);
        pos=mix(pos,rail,unfold);
        norm=mix(norm,normal.x*axis+normal.y*rib+normal.z*cross(axis,rib),unfold);
        normalView=normalMatrix*norm;
        float sweep=mix(a-time*.84,f*6.-time*1.3,unfold);light=.18+major*.36+.8*pow(.5+.5*cos(sweep),12.)+flash;
        vec4 view=modelViewMatrix*vec4(pos,1.);
        depth=-view.z;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader: `
      varying vec3 local,normalView;
      varying float light,depth;
      uniform float dial,split;
      void main(){
        vec3 n=normalize(normalView);
        float k=dot(n,normalize(vec3(-.65,.47,.6)));
        float gleam=pow(max(0.,k),14.)+.55*pow(max(0.,dot(n,normalize(vec3(.8,-.25,.54)))),30.);
        float edge=1.-smoothstep(.0,.045,min(local.y,1.-local.y));
        float stripe=1.-smoothstep(.006,.013,abs(local.x-.032));
        float rim=(1.-smoothstep(.0,.03,local.x))+stripe;
        vec3 steel=mix(vec3(.08,.14,.17),vec3(.33,.49,.56),gleam);
        vec3 color=steel*(.06+.22*max(0.,k)+gleam+edge*.28);
        color*=1.-.82*smoothstep(.08,1.,local.x);
        float band=pow(.5+.5*cos(local.x*9.+n.y*5.+depth*.8),10.);
        color+=vec3(.13,.21,.28)*band*(.24+light)*(.3+gleam);
        color+=vec3(.48,.91,1.)*(rim*.88+.13*edge)*light;
        color+=vec3(.92,.63,.4)*pow(max(0.,-k),9.)*.34;
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  });
  const blades = new InstancedMesh(new BoxGeometry(), material, 60);
  blades.frustumCulled = false;
  return blades;
}
