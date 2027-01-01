-- TICKET (A) and DOG (B). Both frames are pure functions of the voice clock.
local RS=game:GetService("RunService") local SG=game:GetService("StarterGui") local Lt=game.Lighting local HS=game:GetService("HttpService")
for _=1,30 do if pcall(function() SG:SetCoreGuiEnabled(Enum.CoreGuiType.All,false) end) then break end task.wait(.1) end
local RP=game.ReplicatedStorage local castF=RP:WaitForChild("Cast") local setF=RP:WaitForChild("Sets")
local TT={A=HS:JSONDecode(RP:GetAttribute("TA")),B=HS:JSONDecode(RP:GetAttribute("TB"))}
local V,CF,rad,sin,cos,pi=Vector3.new,CFrame.new,math.rad,math.sin,math.cos,math.pi local A=CFrame.Angles local C=Color3.fromRGB
local cam=workspace.CurrentCamera
local W={} for _,s in setF:GetChildren() do W[s.Name]=s:Clone() W[s.Name].Parent=workspace end
local gui=Instance.new("ScreenGui") gui.IgnoreGuiInset=true gui.DisplayOrder=99 gui.Parent=game.Players.LocalPlayer:WaitForChild("PlayerGui")
local slate=Instance.new("Frame") slate.Size=UDim2.fromScale(1,1) slate.BackgroundColor3=Color3.new(1,0,1) slate.BorderSizePixel=0 slate.Parent=gui
local function cl(x) return math.clamp(x,0,1) end
local function ss(a,b,t) local u=cl((t-a)/(b-a)) return u*u*(3-2*u) end
local function mix(a,b,u) return a+(b-a)*u end
local BP,BC={}, {} local function mv(p,cf) BP[#BP+1]=p BC[#BC+1]=cf end
local FAR=CF(0,-400,0)
---------------- faces
local DK=C(34,28,34)
local function fr(par,x,y,w,h,col,r) local f=Instance.new("Frame") f.AnchorPoint=Vector2.new(.5,.5) f.Position=UDim2.fromOffset(x,y) f.Size=UDim2.fromOffset(w,h) f.BackgroundColor3=col f.BorderSizePixel=0 f.Parent=par if r then local c=Instance.new("UICorner") c.CornerRadius=UDim.new(r,0) c.Parent=f end return f end
local function mkface(g,my,bc) local F={}
  F.t={fr(g,122,240,20,60,C(110,190,255),1),fr(g,278,240,20,60,C(110,190,255),1)}
  F.e={fr(g,122,170,46,74,DK,1),fr(g,278,170,46,74,DK,1)} F.h={fr(F.e[1],30,20,16,20,C(255,255,255),1),fr(F.e[2],30,20,16,20,C(255,255,255),1)}
  F.b={fr(g,122,104,92,17,bc,.5),fr(g,278,104,92,17,bc,.5)}
  F.flat=fr(g,200,my,92,14,DK,.5) F.open=fr(g,200,my,84,64,C(70,20,26),.5) F.tg=fr(F.open,42,56,50,30,C(230,100,100),1) F.open.ClipsDescendants=true
  local function arc(low) local c=fr(g,200,my,150,60,DK) c.BackgroundTransparency=1 c.ClipsDescendants=true local o=fr(c,75,low and 6 or 62,112,86,DK,1) o.BackgroundTransparency=1 local s=Instance.new("UIStroke") s.Thickness=14 s.Color=DK s.Parent=o return c end
  F.smile=arc(true) F.sad=arc(false) return F end
local K={smile={-6,98,1,"smile"},laugh={-10,92,.16,"open"},flat={0,106,1,"flat"},shock={-10,78,1.22,"open"},sad={-20,100,.9,"sad"},stern={22,122,.72,"flat"},shut={-18,112,.12,"sad"},rest={-10,108,.1,"smile"},sleep={-4,112,.1,"flat"},yell={16,104,.9,"open"},talk={0,102,1,"open"},sadtalk={-20,102,.86,"open"},soft={-14,100,.9,"smile"}}
local function face(F,k,o,t) o=o or {} local q=K[k] or K.flat
  for i=1,2 do F.b[i].Rotation=(i==1 and 1 or -1)*q[1] F.b[i].Position=UDim2.fromOffset(i==1 and 122 or 278,q[2]) end
  local bl=(t%3.1<.11) and .1 or 1 local eo=q[3]*bl for i=1,2 do F.e[i].Size=UDim2.fromOffset(eo<.3 and 58 or 46,math.max(12,74*eo)) F.h[i].Visible=eo>.4 end
  local m=q[4] local flap=o.say if flap~=nil then m=flap>.3 and "open" or (q[4]=="open" and "flat" or q[4]) end
  for _,n in {"flat","open","smile","sad"} do F[n].Visible=(m==n) end
  local h=flap and 26+44*flap or (k=="shock" and 70 or k=="yell" and 78 or 60) F.open.Size=UDim2.fromOffset(k=="shock" and 60 or 88,h) F.tg.Position=UDim2.fromOffset(42,h-6)
  local tr=o.tear or 0 for i=1,2 do local u=cl(tr*1.3-(i-1)*.25) F.t[i].Visible=u>.02 F.t[i].Size=UDim2.fromOffset(20,20+140*u) F.t[i].Position=UDim2.fromOffset(i==1 and 116 or 284,205+70*u) end end
---------------- people
local AC={} AC.__index=AC local all={}
local function actor(n) local m=castF:WaitForChild(n):Clone() m.Parent=workspace local s=setmetatable({m=m,s=m:GetAttribute("S"),p={},hid={},on=true},AC)
  for _,p in m:GetChildren() do if p:IsA("BasePart") then s.p[#s.p+1]={p,p:GetAttribute("L"),p:GetAttribute("O"),p.Name} end end
  s.F=mkface(m.FaceCard.Face,276,n:sub(1,6)=="DadOld" and C(170,170,176) or n=="Lady" and C(150,140,150) or C(70,48,40)) all[#all+1]=s return s end
local function rx(d) return A(rad(d),0,0) end
function AC:pose(x,y,z,yaw,p,f,fo,t) p=p or {} local s=self.s
  local root=p.cf or CF(x,y,z)*A(0,rad(yaw),0)*A(rad(p.rx or 0),0,rad(p.rz or 0)) local hip=root*CF(0,2*s,0)
  local tor=hip*rx(-(p.lean or 0))*A(0,rad(p.tw or 0),0)*CF(0,s,0) local c={Torso=tor}
  c.Head=tor*CF(0,s,0)*A(rad(p.hx or 0),rad(p.hy or 0),rad(p.hz or 0))*CF(0,.5*s,0)
  c.RA=tor*CF(1.5*s,.6*s,0)*A(0,rad(p.ry or 0),0)*A(rad(p.ra or 0),0,rad(p.ro or 0))*CF(0,-.6*s,0)
  c.LA=tor*CF(-1.5*s,.6*s,0)*A(0,rad(p.ly or 0),0)*A(rad(p.la or 0),0,-rad(p.lo or 0))*CF(0,-.6*s,0)
  c.RL=hip*CF(.5*s,0,0)*A(rad(p.rl or 0),0,0)*CF(0,-s,0) c.LL=hip*CF(-.5*s,0,0)*A(rad(p.ll or 0),0,0)*CF(0,-s,0)
  self.c=c self.vis=true for _,q in self.p do mv(q[1],self.hid[q[4]] and FAR or c[q[2]]*q[3]) end
  face(self.F,f or "flat",fo,t or 0) return self end
function AC:walk(x,y,z,yaw,ph,amp,p,f,fo,t) p=p or {} local a=sin(ph)*amp p.rl=a p.ll=-a p.ra=p.ra or -a p.la=p.la or a return self:pose(x,y+math.abs(cos(ph))*.12,z,yaw,p,f,fo,t) end
local Boy,BoyP,Man,Dad,DadW,Old,OldH,Mom,Ty,TDad,Lady,KB,KC,N1,N2,Cop,Thief=actor"Boy",actor"BoyP",actor"Man",actor"Dad",actor"DadW",actor"DadOld",actor"DadOldH",actor"Mom",actor"Tyler",actor"TDad",actor"Lady",actor"KidB",actor"KidC",actor"Nb1",actor"Nb2",actor"Cop",actor"Thief"
---------------- dogs
local function bk(t) local p=(t*2.4)%1 return p<.5 and sin(p/.5*pi) or 0 end
local DG={} DG.__index=DG
local function dog(n) local m=castF:WaitForChild(n):Clone() m.Parent=workspace local s=setmetatable({m=m,p={},hid={},on=true},DG) for _,p in m:GetChildren() do s.p[#s.p+1]={p,p:GetAttribute("L"),p:GetAttribute("O"),p.Name} end all[#all+1]=s return s end
function DG:pose(x,y,z,yaw,o,t) o=o or {} local b=o.bark or 0 local up=o.lie and .56 or o.sit and 1.35 or 1.3
  local bd=(o.cf or CF(x,y+up+.12*b,z)*A(0,rad(yaw),0))*A(rad((o.sit and 32 or 0)+5*b),0,0)*CF(0,0,-.12*b) local c={Body=bd}
  c.Head=bd*CF(0,.45,-.95)*A(rad((o.hx or 0)+(o.sit and -28 or 0)+16*b),rad(o.hy or 0),rad(o.hz or 0)) c.Tail=bd*CF(0,.35,1.05)*A(rad(-38),0,rad((o.wag or 0)*sin(t*16)))
  local r=o.run and sin(o.run)*45 or 0 for i,k in {"FL","FR","BL","BR"} do local f=i<3 c[k]=bd*CF((i%2==0 and .36 or -.36),-.35,f and -.75 or .8)*A(rad(o.lie and (f and 84 or -80) or o.sit and (f and -32 or 50) or (i==1 or i==4) and r or -r),0,0) end
  self.c=c self.vis=true for _,q in self.p do local cf=c[q[2]]*q[3] if q[4]=="Jaw" or q[4]=="Tongue" then cf=cf*CF(0,-.2*b,0) end if q[4]=="Tongue" and not(o.tongue or b>.2) then cf=FAR end mv(q[1],cf) end return self end
local Wf,DB,DC=dog"Waffles",dog"DogB",dog"DogC"
---------------- props
local function mdl(m,cf) local o=m.PrimaryPart.CFrame for _,p in m:GetDescendants() do if p:IsA("BasePart") then local r=p:GetAttribute("R") if not r then r=o:ToObjectSpace(p.CFrame) p:SetAttribute("R",r) end mv(p,cf*r) end end end
local P=W.Props local Tk={} for i=1,24 do Tk[i]=P["Tk"..i] end local Sh={} for i=1,14 do Sh[i]=P["Sh"..i] end local Big=P.Big
local bigD=Big:FindFirstChildOfClass("SurfaceGui"):FindFirstChild("Date",true)
local function date(i) return i<=31 and "MAR "..i or "APR "..(i-31) end
local rn=Random.new(9) local spot={} for i=1,24 do local a=(i-1)%6 local b=(i-1)//6 spot[i]={(a-2.5)*1.45+rn:NextNumber(-.3,.3),-3.4+b*1.75+rn:NextNumber(-.3,.3),rn:NextNumber(-28,28),rn:NextNumber(0,.12)} end
local function floorT(i) local q=spot[i] return CF(1000+q[1],.13+i*.004,q[2])*A(0,rad(q[3]),0)*rx(90) end
local OF,SF,FF=W.ROurs.Frame,W.RMine.Small,W.RFish.Fish local pG=OF.Panel:FindFirstChildOfClass("SurfaceGui") local stool=W.ROurs.Stool local stool0=stool.CFrame
local CA,CB=W.HospEx.CarA,W.Street.CarB local tix={} for i=1,41 do tix[i]=CA["T"..i] end local d1=CA.T1:FindFirstChildOfClass("SurfaceGui"):FindFirstChild("Date",true)
local function carcol(c) if CA:GetAttribute("K")==c then return end CA:SetAttribute("K",c) for _,p in CA:GetChildren() do if p.Name=="Col" then p.Color=c end end end
local function ntix(n) if CA:GetAttribute("N")==n then return end CA:SetAttribute("N",n) for i=1,41 do local on=i<=n tix[i].Transparency=on and 0 or 1 tix[i]:FindFirstChildOfClass("SurfaceGui").Enabled=on end end
local Bd=W.Bed local c1,c2,dr=Bd.Clo1,Bd.Clo2,Bd.Door local dr0=dr.PrimaryPart.CFrame
local function vis(p,on) p.LocalTransparencyModifier=on and 0 or 1 end
---------------- light, camera
local cc=Instance.new("ColorCorrectionEffect") cc.Parent=Lt local bl=Instance.new("BloomEffect") bl.Intensity=.35 bl.Size=20 bl.Threshold=1.6 bl.Parent=Lt
local PR={day={13.2,2.4,C(150,150,160),C(168,170,178),.14,.08},dull={13.2,1.5,C(132,136,150),C(148,152,164),-.1,.1},room={13.2,1.2,C(164,156,146),C(164,156,146),.08,.08},class={13.2,1.3,C(164,160,154),C(164,160,154),.06,.08},hosp={13.2,.9,C(150,156,166),C(150,156,166),-.04,.08},night={0,.6,C(128,134,184),C(128,134,184),.06,.1},dusk={0,.6,C(144,138,184),C(144,138,184),.08,.1},gold={14.6,2.7,C(172,150,126),C(190,164,136),.18,.08},warm={13.2,1.4,C(172,154,134),C(172,154,134),.14,.08},bnight={0,.3,C(184,166,164),C(184,166,164),.08,.1},bdark={0,.25,C(98,112,172),C(98,112,172),-.05,.14},mem={0,.3,C(184,166,164),C(184,166,164),-.7,.14}}
local pn local function light(n) if pn==n then return end pn=n local p=PR[n] Lt.ClockTime=p[1] Lt.GeographicLatitude=-38 Lt.Brightness=p[2] Lt.Ambient=p[3] Lt.OutdoorAmbient=p[4] cc.Saturation=p[5] cc.Contrast=p[6] Lt.EnvironmentDiffuseScale=0 Lt.EnvironmentSpecularScale=0 Lt.ShadowSoftness=.25 cc.TintColor=(n=="gold" or n=="warm") and C(255,238,214) or C(255,255,255)
  local on=n~="bdark" Bd.Shade.Color=on and C(255,232,180) or C(60,66,92) Bd.Night.PointLight.Brightness=on and .8 or 0 end
local function look(x,y,z,a,b,c,f) cam.CameraType=Enum.CameraType.Scriptable cam.FieldOfView=f cam.CFrame=CFrame.lookAt(V(x,y,z),V(a,b,c)) end
local function pan(p,q,u) u=cl(u) local r={} for i=1,7 do r[i]=mix(p[i],q[i],u) end look(table.unpack(r)) end
local function flap(t) return math.abs(sin(t*15.5))*(.65+.35*sin(t*7.3)) end
local function hand(a,k) return (a.c[k]*CF(0,-1.1*a.s,0)).Position end
local function when(T,t) local i=1 while i<#T-1 and t>=T[i+1]-.14 do i+=1 end local a=T[i]-.14 if i==1 then a=0 end local b=T[i+1]-.14 return i,(t-a)/(b-a),t-a end
---------------- A: the parking tickets
local function frameA(t) local i,u,e=when(TT.A,t) local fcf=CF(1000,8,6.4) local tk=0 local bcf=FAR local st=stool0 local carx,carn=nil,0 local fish=CF(400,8,6.2) local smf=CF(1200,8.1,6.3) local gone=i>=11 Boy.hid.Stick=not(i==9 or i==10) Dad.hid.Baby=i~=18
  if i==1 then light"room" local r=ss(0,.36,u) local tn=ss(.42,.55,u) fish=CF(400,mix(5.9,8,r),6.2)*A(0,0,rad(mix(-9,0,r))) N1:pose(400,.1+.3*math.abs(sin(cl((u-.55)/.4)*pi*2)),mix(3.8,3.2,tn),mix(180,0,tn),{ra=mix(168,20,tn),la=mix(168,20,tn),ro=22*tn,lo=22*tn,hx=mix(16,4,tn)},u>.45 and "laugh" or "flat",nil,t) pan({400.6,4.6,-9.6,400,5.6,5,48},{400,5.6,-7.6,400,5.9,5,46},u)
  elseif i==2 then light"room" TDad:pose(601.8,.06,3,-6,{ra=150+8*sin(t*7),la=150+8*sin(t*7),ro=26,lo=26,hx=6},"laugh",nil,t) Ty:pose(598.2,.06+.4*math.abs(sin(t*8)),2.6,12,{ra=165,la=20},"laugh",nil,t) pan({600.4,5.4,-10.4,600,5.8,5,48},{600,5.8,-8.8,600,6,5,48},u)
  elseif i==3 then light"room" Lady:pose(801.3,.06+.3*math.abs(sin(t*7)),2.8,-8,{ra=74,la=74,ry=24+14*sin(t*14),ly=-24-14*sin(t*14)},"smile",nil,t) pan({800,7.4,.4,800,7.6,6,46},{800.2,5.6,-9.6,800.2,5.8,5,48},ss(.05,.7,u))
  elseif i==4 then light"room" Dad:pose(1002.7,.06,2.8,4,{ra=8,la=mix(8,150,ss(.3,.5,u)),lo=26*ss(.3,.5,u),hx=4,hy=-10},"smile",nil,t) pan({1002,4.9,-5,1002.4,4.7,3,38},{1001,5.8,-7.4,1001,6.3,5,48},ss(.35,.75,u))
  elseif i==5 then light"room" if u<.5 then pan({1002.2,8.8,2.6,1002.2,8.6,6.4,40},{998.6,7.6,2.6,998.6,7.6,6.4,40},u*2) else Dad:pose(1002.7,.06,2.8,4,{la=150,lo=26,hy=-10},"smile",nil,t) pan({1000,7.8,-2,1000,7.9,6.4,50},{1000,7.2,-6.4,1000,7.2,6.4,50},ss(.5,.95,u)) end
  elseif i==6 then light"room" local h=t*13 Ty:pose(1000.2,.06+.12*math.abs(sin(h)),-.6,176,{ra=126+6*sin(h),lean=-6},"laugh",nil,t) KB:pose(998.4,.06+.12*math.abs(sin(h+1)),-1.6,190,{ra=40,la=60,ry=40,ly=-40,lean=16*math.abs(sin(h*.5))},"laugh",nil,t) KC:pose(1001.9,.06+.12*math.abs(sin(h+2)),-1.6,166,{la=120,ra=70,ry=30},"laugh",nil,t) Boy:pose(999,.06,-5.6,180,{hx=-16},"sad",nil,t) pan({1000.6,6.6,5.8,1000,2.6,-2.4,64},{1000.3,6.4,5.2,999.8,2.5,-2.4,62},u)
  elseif i==7 then light"room" st=FAR if u<.4 then Boy:pose(1001.3,.06,.6,76,{hx=24,ra=20+50*ss(.05,.15,u)},"talk",{say=flap(t)},t) Dad:pose(998.9,.06,1.2,-62,{hx=-16,ra=8,la=8},"flat",nil,t) pan({1000.4,4.6,-9.4,1000,3.5,1,44},{1000.3,4.6,-8.8,1000,3.5,1,44},u/.4) else Dad:pose(998.5,.06,1.2,-20,{hx=mix(14,-6,ss(.58,.72,u)),hy=mix(-40,0,ss(.58,.72,u)),ra=8,la=8},"soft",{say=u>.72 and flap(t) or nil},t) pan({999.2,4.8,-4.8,998.6,4.7,1.2,34},{999,4.8,-4,998.6,4.7,1.2,32},(u-.4)/.6) end
  elseif i==8 then light"class" Ty:pose(1799.4,2.4,5,-6,{ra=100+24*sin(t*6),la=130,lo=20},"talk",{say=flap(t)},t) KB:pose(1797.9,.05,2.2,-30,{ra=96,ry=-10,la=30,lean=8*math.abs(sin(t*9))},"laugh",nil,t) KC:pose(1803.6,.05,3.4,30,{la=96,ra=70,lean=8*math.abs(sin(t*9+1))},"laugh",nil,t) Boy:pose(1801.5,.05,-2.6,8,{hx=-20,ra=4,la=4},"sad",nil,t) pan({1801,4.6,-11.6,1800.6,3.9,2,52},{1801.2,4.2,-10.4,1800.7,3.7,2,50},u)
  elseif i==9 then light"class" Boy:walk(1800,.05,mix(-5.4,-3.4,u),180,t*6,18,{hx=-20,hy=0},"sad",nil,t) KB:pose(1801.9,.05,-4.6+u,112,{ra=80+16*math.abs(sin(t*9)),la=80,ry=14},"laugh",nil,t) KC:pose(1798.1,.05,-4.2+u,-112,{la=82+16*math.abs(cos(t*9)),ra=40},"laugh",nil,t) pan({1800.3,3.7,-11.4,1800,2.2,-3.6,40},{1800.1,3.3,-9.4,1800,2,-3,38},u)
  elseif i==10 then if u<.42 then light"day" local bx=mix(9,-7,u/.42) Boy:walk(bx,.24,.8,90,t*17,52,{lean=14},"sad",{tear=.8},t) for k=1,8 do local q=((t*1.4+k*.37)%1) mv(Tk[k],CF(bx+.8+q*6,2.2+sin(q*4+k)*.8+k*.1,.8+sin(k*2.1)*q*2)*A(t*5+k,k,t*4)) end tk=8 look(bx-5.4,3.2,-4.6,bx-.4,2.5,.8,48)
    else light"room" local g=(u-.42)/.58 local pl=ss(.62,1,g) Boy:pose(1000.3,2.25,3.7,180,{ra=148-24*pl,la=148-24*pl,lean=-10*pl,hx=20,rl=6*sin(t*20)*(1-pl),ll=-6*sin(t*20)*(1-pl)},"stern",nil,t) fcf=CF(1000,8-.5*pl,6.4-.9*pl)*A(rad(-10*pl),0,rad(2.4*sin(t*18)*ss(.1,.4,g)*(1-pl))) pan({1004,5.6,-6.4,1000.3,6.2,5,48},{1003.4,5.8,-5.4,1000.3,6.2,5,48},g) end
  elseif i==11 then light"room" local f=cl(e/.42) local hit=e-.42 fcf=CF(1000,mix(7.5,.45,f*f),mix(5.5,3.4,f))*A(rad(mix(-10,90,f)),0,rad(hit>0 and 3 or 0)) Boy:pose(1003.5,.06,2.6,62,{ra=30,la=30,ro=20,lo=20,lean=-8*ss(.42,.6,e)},"shock",nil,t) if hit>0 then for k=1,24 do local q=cl(hit/(.75+k*.018)) local g=floorT(k) mv(Tk[k],q>=1 and g or CF(mix(1000,g.X,q),.3+4.6*q*(1-q)*(1.4+spot[k][4]*8),mix(3,g.Z,q))*A(q*7+k,k,q*5)) end tk=24 for k=1,14 do local q=cl(hit/.6) mv(Sh[k],CF(1000+sin(k*2.4)*4.4*q,.12+3*q*(1-q),2.4-cos(k*1.7)*3.4*q)*A(q*6*(1-q),k,q*5*(1-q))) end end pan({1000,4.6,-9,1000,3.4,3,50},{1000,5.2,-8.2,1000,1.4,1,50},ss(0,.4,u))
  elseif i==12 then light"room" fcf=CF(1000,.45,3.4)*A(rad(90),0,rad(3)) Boy:pose(1000,-1.26,1.3,0,{rl=88,ll=88,ra=76,la=76,ry=22,ly=-22,hx=-16,lean=8},u>.45 and "shock" or "sad",{tear=.7},t) bcf=CF(1000,.95,-.35)*A(rad(-58),pi,0) pan({1000.9,3.6,-6,1000,1.7,1,38},{1000.7,3.2,-4.8,1000,1.8,1,34},u)
  elseif i==13 then light"room" fcf=CF(1000,.45,3.4)*A(rad(90),0,rad(3)) pan({998.4,4.3,-4.6,998.4,.1,-2.1,38},{1001.4,4.1,-4.1,1001.4,.1,-1.6,38},ss(0,1,u))
  elseif i==14 then light"room" fcf=CF(1000,.45,3.4)*A(rad(90),0,rad(3)) local n=math.clamp(math.floor(u*1.08*41)+1,1,41) bigD.Text=date(n) local q=(u*1.08*41)%1 bcf=CF(1000,4.4+(n<41 and .05*(1-q) or 0),0)*A(0,0,rad(((n*5)%7-3)*.9)) look(1000,4.4,-4.2+.4*u,1000,4.4,0,46)
  elseif i==15 then light"dull" pan({2194.6,7.4,-10.4,2192.8,8.7,-1.7,50},{2200,5.4,-22,2200,11.4,13,58},ss(.12,.62,u))
  elseif i==16 then light"room" fcf=CF(1000,.45,3.8)*A(rad(90),0,rad(3)) local d=ss(.05,.6,u) Boy:pose(1001,-1.24,.9,14,{rl=88,ll=88,ra=44,la=44,ry=10,ly=-10,hx=-18*(1-d),hy=30*d},"sad",{tear=.8},t) bcf=CF(1001,.8,-.75)*A(rad(-64),pi,0) Mom:pose(998.5,mix(.06,-1.82,d),1,-18,{rl=88*d,ll=88*d,ra=20,la=30,hy=-26*d,hx=-10*d},"soft",nil,t) pan({999.8,4,-8.6,999.8,2.3,1,42},{999.8,3.6,-7.8,999.8,1.9,1,40},u)
  elseif i==17 then light"hosp" pan({2596.4,7,-6,2599.4,3.6,2.6,42},{2598.4,5.7,-1.6,2599.1,3.4,2.6,28},ss(0,1,u))
  elseif i==18 then light"hosp" Dad:pose(2602,0,-1.6,0,{ra=78+1.5*sin(t*2),ry=20,la=10,hx=-20,hy=-14,lean=3},"soft",{tear=ss(.2,.9,u)},t) local h=hand(Dad,"RA") pan({2600.9,5.8,-10,2602.8,3.8,-1.8,40},{2601.6,5.6,-8.6,2602.9,3.9,-2.2,36},ss(.1,.9,u))
  elseif i==19 then light"night" local dv=1-(1-cl(e/.75))^2 carx=mix(-30,4,dv) carn=0 local r=cl((e-.85)/(math.max(.7,(TT.A[20]-TT.A[19])-1.0))) if e>.8 then Dad:walk(2202.5-2.5*r,.22,mix(-2.6,12,r),180,t*17,54,{lean=14},"yell",nil,t) end pan({2210.5,5,-18.5,2202.4,4.4,-1,54},{2207.5,5,-17,2201,5,6,50},ss(.35,1,u))
  elseif i==20 then light"hosp" local dn=(u*3)%1 local nt=dn>.5 W.Nicu.Win.Color=nt and C(26,34,72) or C(200,232,250) Lt.Ambient=nt and C(104,112,152) or C(150,156,166) Lt.OutdoorAmbient=Lt.Ambient pn=nil Dad:pose(2603.6,-.18,1.4,86,{rl=88,ll=88,ra=66,la=20,hx=-14+4*sin(u*9),hz=u>.66 and 8 or 0},u>.33 and u<.6 and "sleep" or "soft",nil,t) pan({2601,5.8,-11.6,2601.7,4,2,52},{2601.2,5.4,-10.4,2601.8,3.8,2,50},u)
  elseif i==21 then carx=4 carn=math.clamp(math.floor(mix(1,41,ss(.04,.86,u))),1,41) local nt=(u*4.5)%1>.55 light"dull" pn=nil Lt.Brightness=nt and .15 or 1.5 Lt.Ambient=nt and C(84,94,150) or C(132,136,150) Lt.OutdoorAmbient=Lt.Ambient Cop:pose(2206.9,.24,-2.3,10,{ra=74+16*sin(t*14),ry=30,la=20,hx=-10,lean=6},"flat",nil,t) pan({2214.6,6,-13,2205.6,3.8,-5,40},{2212.8,5.7,-10.6,2206,3.9,-5.2,38},u)
  elseif i==22 then light"dull" Man:pose(2200.2,.22,1,0,{hx=-4+4*ss(.3,.8,u)},"flat",nil,t) pan({2201,4.8,-8.6,2200.2,4,1,40},{2200.8,4.7,-6.4,2200.2,4.2,1,36},u)
  elseif i==23 then light"hosp" Old:pose(2800,3.0,-.2,0,{rx=90,ra=8,la=4},"sleep",nil,t) Man:pose(2796.2,.02,1.8,-84,{rl=88,ll=88,ra=20,la=64,hx=-14,lean=8},"sad",{tear=ss(.3,1,u)},t) pan({2797.4,7,-10.4,2798.1,3.6,2,48},{2797.6,6.8,-9.2,2798.1,3.7,2.2,46},u)
  elseif i==24 then light"gold" carx=4 carn=1 d1.Text="DEC 22" if u<.52 then local r=u/.52 Man:walk(mix(2200.6,2202,r),.22,mix(10.6,1.2,r),188-8,t*7,26,{hx=-8},"flat",nil,t) Man:pose(mix(2200.6,2202.4,r),.22+math.abs(cos(t*7))*.1,mix(10.6,.8,r),-6,{rl=24*sin(t*7),ll=-24*sin(t*7),ra=-18*sin(t*7),la=18*sin(t*7),hx=-10},r>.75 and "shock" or "flat",nil,t) pan({2212.6,5.8,-13,2203,4,-1,46},{2211.4,5.6,-11.6,2204,4,-3,42},r) else local g=(u-.52)/.48 local n=V(cos(rad(36)),sin(rad(36)),0) local up=V(-n.Y,n.X,0) local c=V(2206.2,3.72,-5.1)+up*-.1 local p=c+n*mix(3.4,2.5,g)+V(0,0,-.2) cam.CameraType=Enum.CameraType.Scriptable cam.FieldOfView=36 cam.CFrame=CFrame.lookAt(p,c,up) end
  else light"warm" local h=ss(0,.9,e) local tn=ss(1.3,1.9,e) smf=CF(1200,mix(5.9,8.1,h),6.2)*A(0,0,rad(mix(-7,0,h))) Man:pose(1198.3,.06,mix(3.6,2.6,tn),mix(180,200,tn),{ra=mix(165,10,tn),la=mix(165,60*ss(2.2,2.7,e),tn),lo=20*ss(2.2,2.7,e),hx=16,hy=0},"smile",nil,t) OldH:pose(1202,.06,2.4,mix(172,158,tn),{ra=mix(8,96,ss(1.9,2.4,e)),ro=10*ss(1.9,2.4,e),ry=26*ss(1.9,2.4,e),hx=14},"smile",nil,t) pan({1200.2,5.4,-9,1200,5.4,5,48},{1200,5.8,-7.2,1200,5.9,5,46},ss(0,1,u)) end
  if tk<1 and i>=12 and i<=16 then for k=1,24 do mv(Tk[k],floorT(k)) end for k=1,14 do mv(Sh[k],CF(1000+sin(k*2.4)*4.4,.12,2.4-cos(k*1.7)*3.4)*A(0,k,0)) end elseif tk==8 then for k=9,24 do mv(Tk[k],FAR) end for k=1,14 do mv(Sh[k],FAR) end elseif tk<1 then for k=1,24 do mv(Tk[k],FAR) end for k=1,14 do mv(Sh[k],FAR) end end
  pG.Enabled=not(i>11 or (i==11 and e>.42)) OF.Glass.LocalTransparencyModifier=(i>=11) and 1 or 0 if i>=11 and i<=16 then st=FAR end
  mv(stool,st) mv(Big,bcf) mdl(OF,fcf) mdl(SF,smf) mdl(FF,fish) carcol(i<22 and C(70,110,170) or C(150,156,164)) ntix(carn) mdl(CA,carx and CF(2200+carx,1.9,-5.6) or FAR) mv(P.Bag,FAR)
end
---------------- B: the dog
local function frameB(t) local i,u,e=when(TT.B,t) local th,eo,fin,door,bag=9,0,0,0,FAR local carx=nil DadW.hid.Torch=not(i>=20) local X=3000
  local function bed(f,o) o=o or {} BoyP:pose(X-.3,o.y or 1.05,5.2,o.yaw or 0,{rl=88,ll=88,ra=o.ra or 30,la=o.la or 30,hx=o.hx or 0,hy=o.hy or 0,lean=o.lean or -6},f,o.f,t) end
  local function waf(o,x,z,yaw) Wf:pose(x or X+.9,2.4,z or 2.4,yaw or 0,o,t) end
  if i==1 then light"dusk" local fl=ss(.46,.56,u) local tx=u<.5 and mix(7,.6,u/.5) or mix(.6,10,(u-.5)/.5) Thief:walk(tx,.22,.9,u<.5 and 90 or -90,t*(u<.5 and 7 or 17),u<.5 and 24 or 54,{la=u<.5 and 20 or nil,hx=0,lean=u<.5 and 10 or 14},u<.44 and "stern" or "shock",nil,t) local b=u>.4 and bk(t) or 0 DB:pose(-1.4+1.4*ss(.5,1,u),.1,2.8,-76,{bark=b,wag=8},t) DC:pose(-2.6+1.6*ss(.5,1,u),.1,.6,-88,{bark=u>.4 and bk(t+.17) or 0,wag=8},t) pan({1.2,4.4,-13.4,1.0,3,1,52},{.8,4,-12,.8,2.8,1,52},u)
  elseif i==2 then light"day" Boy.hid.Stick=true Boy:pose(1.25,.22,.6,-10,{la=66,lo=0,ly=-46,ra=10+130*ss(.45,.6,u)*(1),ro=16,hx=0},"smile",nil,t) Wf:pose(-.9,.22,.6,-6,{sit=true,wag=40,tongue=true,hz=8*sin(t*4)},t) N2:walk(mix(-6,6.4,u),.12,6.4,-90,t*7,26,{ra=150+14*sin(t*10)},"smile",nil,t) pan({.6,3.4,-8.8,.2,2.4,1,44},{.4,3.1,-7.6,.2,2.3,1,42},u)
  elseif i==3 then light"bnight" if u<.5 then door=1 local r=cl(u/.36) local tn=ss(.34,.44,u) Dad.hid.Baby=true Dad:walk(X+mix(-8.6,-1.5,r),0,mix(-3.2,-3.8,r),mix(-90,180,0)+(tn*-90),t*7*(r<1 and 1 or 0),r<1 and 24 or 0,{ra=tn*140+tn*10*sin(t*9),ro=14*tn},"smile",nil,t) bed("smile",{hy=30*(1-r)}) waf({lie=true,wag=10}) pan({X+3.8,6.2,8,X-1.6,3.4,-3.6,56},{X+3,5.9,7.2,X-1.6,3.6,-4,52},u*2) else waf({bark=bk(t),wag=6}) bed("shock",{lean=-12}) pan({X-1.6,5.4,-7,X+.4,3.4,3.4,46},{X-1.3,5.1,-5.8,X+.4,3.5,3.4,44},(u-.5)*2) end
  elseif i==4 then light"bnight" door=1 Dad.hid.Baby=true Dad:pose(X-1.6,0,-3.8,180,{ra=76,la=76,ro=14,lo=14,lean=-6-4*bk(t)},"shock",nil,t) waf({bark=bk(t),wag=6},X+.75,.6) pan({X+.5,6,6.2,X-.3,3.5,-4,56},{X+.4,5.9,5.4,X-.3,3.6,-4,54},u)
  elseif i==5 then light"bnight" eo=.32 Dad.hid.Baby=true Dad:pose(X-1.7,0,-4,176,{hx=-6,ra=6,la=6},"sad",nil,t) pan({X-1.2,5.2,3,X-1.05,4.9,-5,40},{X-1.1,5.2,2,X-1,4.9,-5,38},u)
  elseif i==6 then light"dull" Dad.hid.Baby=true Dad:walk(mix(-5,-2.2,u),.22,-.9,-90,t*6,22,{ra=60,la=60,ry=16,ly=-16,hx=-20},"sad",nil,t) bag=Dad.c.Torso*CF(0,-.35,-1.25) N1:pose(2.5,.22,2.2,62,{la=126,lo=-12,hy=-16},"talk",{say=flap(t)},t) N2:pose(.7,.22,2.8,20,{ra=10,la=8,hy=-34,hx=0},"stern",nil,t) DC:pose(-.8,.22,2,-14,{sit=true,wag=36,tongue=true},t) pan({-.3,4.8,-13.6,-.5,3.1,1,50},{-.5,4.6,-12.6,-.6,3.1,1,50},u)
  elseif i==7 then light"bnight" door=1 Dad.hid.Baby=true Dad:pose(X-6.6,0,-3,-128,{hx=-10,ra=6,la=6},"sad",nil,t) BoyP:pose(X+1.9,.95,1.2,-104,{rl=88,ll=80,ra=48,la=48,ry=40,ly=-40,hx=-14},"stern",nil,t) waf({lie=true},X-.6,3.4,60) pan({X+8,4.6,2.8,X-2,3.6,-.9,48},{X+7.6,4.5,2.6,X-2,3.6,-.9,46},u)
  elseif i==8 then light"bnight" BoyP:pose(X-7.1,0,-2.5,90,{ra=112+18*ss(.3,.45,u),hx=16},"stern",nil,t) pan({X-3.2,4.8,2.6,X-7.9,3.2,-2.5,44},{X-3.8,4.6,1.8,X-8,3.3,-2.5,42},u)
  elseif i==9 then light"dusk" carx=u<.55 and 5 or 5+30*((u-.55)/.45)^2 if u<.55 then DadW:pose(1.6,.22,1,-4,{ra=150+14*sin(t*9),ro=14,hx=8},"sad",nil,t) end pan({-2.6,4.4,-17,3,3.8,0,48},{-2.6,4.4,-16,3.4,3.8,0,48},u)
  elseif i==10 then light"bnight" bed("smile",{ra=62,hy=-20,hx=-6}) waf({lie=true,wag=30,tongue=true,hy=10},X+1.1,3.6,-10) pan({X+.2,4.8,-3.6,X+.3,3.1,4.4,42},{X+.3,4.6,-2.2,X+.3,3.1,4.4,40},u)
  elseif i==11 then light(u<.5 and "bnight" or "bdark") bed(u<.5 and "smile" or "rest",{la=8,ra=mix(96,30,ss(.6,.9,u)),hy=-34*(1-ss(.6,.9,u))}) waf({lie=true},X-1.4,3,10) pan({X+.2,5.2,-4.6,X+1.6,3.2,5.4,46},{X+.4,5,-3.8,X+1.4,3.2,5.4,44},u)
  elseif i==12 then light"bdark" waf({bark=u>.12 and bk(t) or 0,wag=4},X+.1,2.3) bed("sleep",{lean=-60}) pan({X+.5,4.4,-5.6,X+.1,3.8,2.4,40},{X+.4,4.4,-4.4,X+.1,3.9,2.4,38},u)
  elseif i==13 then light"bdark" waf({bark=bk(t),wag=4},X+1.2,2.3) bed("shock",{hy=mix(0,40,ss(.15,.4,u)),hx=0}) if u<.5 then pan({X-1.4,4.7,0,X-.2,3.6,5.2,40},{X-1.4,4.6,.6,X-.2,3.6,5.2,38},u*2) else pan({X-.8,4.9,3.6,X-9,3.9,-3.2,40},{X-1.6,4.8,2.8,X-9,3.9,-3.2,38},(u-.5)*2) end
  elseif i==14 then light"bdark" waf({bark=bk(t),wag=4},X+.5,2.1) pan({X-.4,5.6,8,X+.3,3.6,-3,46},{X-.1,5.2,5.6,X+.2,4.6,-8,40},ss(0,1,u))
  elseif i==15 then light"mem" eo=.5 Dad.hid.Baby=true Dad:pose(X-1.5,0,-3.8,178,{ra=8,la=8,hx=-4},"sad",nil,t) waf({bark=bk(t)},X+1.2,2.1) pan({X-.6,5.5,7,X-.9,4.2,-4,42},{X-.6,5.2,3,X-1,4.6,-4,40},u)
  elseif i==16 then light"mem" eo=.6 th=11 Dad.hid.Baby=true Dad:pose(X-1.5,0,-3.8,178,{ra=8,la=8,hx=-4},"sad",nil,t) pan({X-.6,5.2,3,X-1,4.6,-4,40},{X-.35,5.5,-3.4,X+.1,5.5,-8,38},ss(.15,.95,u))
  elseif i==17 then light"bdark" th=11 pan({X-.5,5,-.6,X+.1,4.9,-8,42},{X-.5,5,-1.2,X+.1,4.9,-8,42},u)
  elseif i==18 then light"bdark" th=mix(11,27,ss(.25,1,u)) pan({X-.5,5.1,-2,X+.15,5.2,-8,40},{X-.5,5.3,-3.4,X+.2,5.5,-8,38},u)
  elseif i==19 then light"bdark" th=27 if u<.55 then eo=ss(.12,.2,u)*(1-ss(.33,.36,u)*(1-ss(.36,.4,u))) th=mix(27,36,ss(.2,.5,u)) pan({X-.45,5.6,-4,X+.32,5.9,-9,36},{X-.4,5.8,-5,X+.34,6,-9,34},u/.55) else bed("shock",{lean=-16,ra=70,la=70,hx=0}) waf({bark=bk(t)},X+1.2,3,-4) pan({X-.3,4.6,-.8,X-.1,3.6,5.2,42},{X-.3,4.4,.2,X-.1,3.6,5.2,38},(u-.55)/.45) end
  elseif i==20 then light"bdark" th=36 local f=cl((e-.35)/.32) door=-f*f if e>.62 then DadW:pose(X-10.4+1.3*ss(.62,1,e),0,-3.2,-90,{rl=e<.95 and 70 or 0,ra=80,la=30,lean=8},"yell",nil,t) end pan({X-.4,4.7,2.2,X-9,3.9,-3.2,46},{X-1,4.6,1.6,X-9,3.9,-3.2,44},u)
  elseif i==21 then light"bdark" th=36 door=-1 DadW:pose(X-8.6,.1,-3.2,-84,{ra=78,la=20,ro=8,lo=8},"stern",nil,t) pan({X-3.6,2.7,-2.6,X-8.6,4.2,-3.2,46},{X-4.4,2.8,-2.7,X-8.6,4.4,-3.2,42},u)
  elseif i==22 then light"bdark" th=36 door=-1 DadW:pose(X-3.4,0,-1.6,-24,{ra=84,ry=-6,la=10,hx=0},"stern",{say=flap(t)},t) pan({X-1.2,5.1,-6.6,X-3.3,4.6,-1.6,38},{X-1.4,5,-5.8,X-3.3,4.7,-1.6,34},u)
  elseif i==23 then light"bdark" th=36 door=-1 local r=ss(.25,1,u) local dx,dz=X+mix(-1.6,-12,r),mix(1.2,-3.2,cl(r*1.5)) DadW:walk(dx,0,dz,mix(40,72,cl(r*2)),t*16,u>.2 and 46 or 0,{ra=60,la=70,ry=30,ly=-30,lean=8},"yell",nil,t) local c=DadW.c.Torso BoyP:pose(0,0,0,0,{cf=c*CF(-.3,-1.25,-1.15)*A(0,pi,0),ra=80,la=80,rl=40,ll=40,hx=0},"shock",nil,t) Wf:pose(0,0,0,0,{cf=c*CF(1.7,-.5,-.6),run=t*10,hy=-20},t) pan({X+3.4,5.8,6.6,X-3,3.6,-1.4,52},{X+2,5.6,4.6,X-7,3.8,-3,46},ss(.1,.9,u))
  elseif i==24 then light"bdark" th=mix(36,7,ss(.2,1,u)) fin=1 door=-1 eo=1-ss(.55,.7,u) pan({X-.6,4.8,.6,X+.4,4.8,-8,46},{X-.4,5,-1.8,X+.3,5,-8,42},u)
  else light"bdark" th=7*(1-ss(.35,.62,e)) fin=1-ss(.05,.32,e) door=-1 pan({X-.4,5,-1.8,X+.3,5,-8,42},{X-.1,5,-3,X+.1,5,-8,42},cl(u)) end
  -- closet, eyes, fingers, door
  mdl(c1,CF(X-1.17,4.05,-8)) local hg=CF(X+2.32,4.05,-8)*A(0,rad(th),0) mdl(c2,hg*CF(-1.15,0,0))
  for k=1,2 do local x=X+(k==1 and .3 or .64) local on=eo>.04 mv(Bd["Eye"..k],on and CF(x,6,-9.3) or FAR) Bd["Eye"..k].Size=V(.27,math.max(.03,.34*eo),.2) mv(Bd["Pu"..k],eo>.3 and CF(x+.01,6,-9.17) or FAR) end
  for k=1,4 do mv(Bd["Fin"..k],fin>.02 and hg*CF(-2.34+.0,.35+k*.3,-.55+.6*fin+(k==2 and .1 or 0))*A(0,rad(8),rad(4*(k-2))) or FAR) end
  local dh if door>=0 then dh=dr0*CF(0,0,1.8)*A(0,rad(-86*door),0)*CF(0,0,-1.8) else dh=CF(X-9.2,.1,-3.2)*A(0,0,rad(88*door))*CF(0,3.75,0) end mdl(dr,dh)
  mv(P.Bag,bag) mdl(CB,carx and CF(carx,1.9,-5) or FAR) local fk=.6 end
---------------- run
local function frame(t) table.clear(BP) table.clear(BC) for _,a in all do a.vis=false end
  if (workspace:GetAttribute("Which") or "A")=="A" then frameA(t) else frameB(t) end
  for _,a in all do if not a.vis and a.on then for _,q in a.p do mv(q[1],FAR) end end a.on=a.vis end
  workspace:BulkMoveTo(BP,BC,Enum.BulkMoveMode.FireCFrameChanged) slate.Visible=false end
RS:BindToRenderStep("film",Enum.RenderPriority.Last.Value,function()
  local still=workspace:GetAttribute("Still") local go=workspace:GetAttribute("Go")
  if still then frame(still) elseif go then local a,b=workspace:GetAttribute("From"),workspace:GetAttribute("To") local t=a+workspace:GetServerTimeNow()-go if t<a then frame(a) slate.Visible=true elseif t<b then frame(t) else frame(b-.02) slate.Visible=true end else frame(0) end
end)
workspace:SetAttribute("Ready",true)
