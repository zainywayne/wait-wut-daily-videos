
local RSt=game.ReplicatedStorage if RSt:FindFirstChild("Cast") then RSt.Cast:Destroy() end
for _,n in {"Baseplate","SpawnLocation"} do local x=workspace:FindFirstChild(n) if x then x:Destroy() end end
game.Players.CharacterAutoLoads=false
pcall(function() local s=game:GetService("StudioDeviceSimulatorService") s:SetDeviceAsync("iphone_7") s:SetOrientationAsync(Enum.ScreenOrientation.Portrait) s:SetResolutionAsync(1920,1080) end)
local cast=Instance.new("Folder") cast.Name="Cast"
local C=Color3.fromRGB local V=Vector3.new local CF=CFrame.new local A=CFrame.Angles local SP=Enum.Material.SmoothPlastic
local function person(name,o)
  local s=o.s or 1 local d=Instance.new("HumanoidDescription") d.HairAccessory=tostring(o.hair)
  local m=game.Players:CreateHumanoidModelFromDescription(d,Enum.HumanoidRigType.R6) local skin=o.skin or C(244,204,170)
  local L={Head=m.Head,Torso=m.Torso,RA=m["Right Arm"],LA=m["Left Arm"],RL=m["Right Leg"],LL=m["Left Leg"]}
  local h=m:FindFirstChildOfClass("Accessory").Handle local at=h:FindFirstChildOfClass("Attachment") local hcf=m.Head[at.Name].CFrame*at.CFrame:Inverse()
  local out=Instance.new("Model") out.Name=name out:SetAttribute("S",s)
  local function put(p,limb,cf,nm) p.Anchored=true p.CanCollide=false p.CanQuery=false p.CanTouch=false p:SetAttribute("L",limb) p:SetAttribute("O",cf) p.Name=nm p.Parent=out return p end
  local long=o.sleeve=="long" local ac=long and (o.arm or o.shirt) or skin
  local cols={Head=skin,Torso=o.shirt,RA=ac,LA=ac,RL=o.pants,LL=o.pants}
  for k,p in L do for _,c in p:GetChildren() do if not c:IsA("SpecialMesh") then c:Destroy() end end p.Size*=s p.Color=cols[k] p.Material=SP p.TopSurface=0 p.BottomSurface=0 put(p,k,CFrame.new(),k) end
  local mesh=h:FindFirstChildOfClass("SpecialMesh") for _,c in h:GetChildren() do if c~=mesh then c:Destroy() end end if mesh then mesh.Scale*=s if o.hc then mesh.TextureId="" end end h.Size*=s if h:IsA("MeshPart") and o.hc then h.TextureID="" end if o.hc then h.Color=o.hc end put(h,"Head",CF(hcf.Position*s)*hcf.Rotation,"Hair")
  local function bit(limb,x,y,z,sx,sy,sz,col,nm,r,shape,mat) local p=Instance.new("Part") p.Size=V(sx,sy,sz)*s p.Color=col p.Material=mat or SP p.TopSurface=0 p.BottomSurface=0 if shape then p.Shape=shape end return put(p,limb,CF(V(x,y,z)*s)*(r or CFrame.new()),nm or "Bit") end
  for _,k in {"RA","LA"} do if long then bit(k,0,-.78,0,1.03,.46,1.03,o.glove or skin,"Hand") else bit(k,0,.68,0,1.08,.68,1.08,o.shirt,"Sleeve") end end
  for _,k in {"RL","LL"} do bit(k,0,-.84,-.08,1.04,.34,1.2,o.shoe or C(50,45,48),"Shoe") end
  if o.collar then bit("Torso",0,.9,-.02,1.0,.22,1.06,o.collar) end if o.stripe then bit("Torso",0,.15,0,2.03,.34,1.03,o.stripe) end
  local fc=bit("Head",0,-.02,-.625,1.16,1.16,.02,C(0,0,0),"FaceCard") fc.Transparency=1 fc.CastShadow=false
  local g=Instance.new("SurfaceGui") g.Name="Face" g.Face=Enum.NormalId.Front g.CanvasSize=Vector2.new(400,400) g.LightInfluence=.9 g.Parent=fc
  if o.f then o.f(bit) end out.PrimaryPart=L.Torso out.Parent=cast m:Destroy() return out end
local jeans=C(70,84,120)
local function plaid(b) for _,x in {-.55,.55} do b("Torso",x,0,0,.16,2.02,1.03,C(120,30,34)) end for _,y in {-.5,.35} do b("Torso",0,y,0,2.03,.16,1.02,C(120,30,34)) end end
local function tkts(b) for i,q in {{-.45,.5,.2},{.4,.62,-.25},{.1,.05,.1},{-.5,-.35,-.2},{.5,-.4,.3}} do b("Torso",q[1],q[2],.53,.55,.7,.04,C(255,232,110),"Stick",A(0,0,q[3])) b("Torso",q[1],q[2]+.2,.555,.45,.1,.02,C(210,50,50),"Stick",A(0,0,q[3])) end end
person("Boy",{s=.68,hair=63690008,shirt=C(38,150,170),pants=jeans,shoe=C(235,235,235),stripe=C(245,245,245),f=tkts})
person("BoyP",{s=.68,hair=63690008,shirt=C(120,165,225),pants=C(120,165,225),shoe=C(244,204,170)})
person("Man",{s=1,hair=63690008,shirt=C(38,110,130),pants=C(52,56,72),sleeve="long",collar=C(240,240,240),shoe=C(60,44,36)})
local function baby(b) b("RA",0,-1.28,-.05,.62,.34,.4,C(150,205,240),"Baby") b("RA",-.33,-1.26,-.05,.32,.32,.32,C(250,206,186),"Baby",nil,Enum.PartType.Ball) end
person("Dad",{s=1.03,hair=62234425,shirt=C(190,52,50),pants=jeans,sleeve="long",f=function(b) plaid(b) baby(b) end})
person("DadW",{s=1.03,hair=62234425,shirt=C(60,72,104),pants=C(60,72,104),sleeve="long",f=function(b) b("Torso",-.5,.45,-.52,.5,.24,.05,C(250,250,250)) b("Torso",0,.1,0,2.04,.18,1.04,C(236,214,80)) b("RA",0,-1.15,-.5,.34,.34,1.3,C(40,40,46),"Torch") b("RA",0,-1.15,-1.2,.5,.5,.25,C(255,250,220),"Torch",nil,nil,Enum.Material.Neon) end})
person("DadOld",{s=1.0,hair=62234425,hc=C(205,205,210),skin=C(238,198,168),shirt=C(196,214,232),pants=C(196,214,232),sleeve="long"})
person("DadOldH",{s=1.0,hair=62234425,hc=C(205,205,210),skin=C(238,198,168),shirt=C(190,52,50),pants=jeans,sleeve="long",f=plaid})
person("Mom",{s=.97,hair=376526888,shirt=C(235,170,80),pants=C(80,90,130)})
person("Tyler",{s=.7,hair=62743701,shirt=C(240,130,50),pants=C(60,70,90)})
person("TDad",{s=1.05,hair=62743701,hc=C(60,42,34),shirt=C(240,240,245),pants=C(40,46,70),stripe=C(214,52,48),sleeve="long"})
person("Lady",{s=.92,hair=48474294,hc=C(214,214,220),skin=C(226,178,146),shirt=C(150,110,190),pants=C(120,84,160)})
person("KidB",{s=.62,hair=16630147,skin=C(170,118,84),shirt=C(90,185,90),pants=C(90,80,70)})
person("KidC",{s=.62,hair=376526888,hc=C(80,44,34),shirt=C(245,205,70),pants=C(80,100,170)})
person("Nb1",{s=.98,hair=62743701,hc=C(120,80,50),shirt=C(120,170,110),pants=C(200,185,150)})
person("Nb2",{s=.96,hair=376526888,hc=C(60,36,30),skin=C(214,160,120),shirt=C(240,120,130),pants=C(245,245,245)})
person("Cop",{s=1,hair=62234425,hc=C(60,42,32),shirt=C(48,66,120),pants=C(36,44,76),f=function(b) b("Head",0,.55,0,1.5,.5,1.5,C(36,44,80)) b("Head",0,.38,-.7,1.3,.1,.7,C(24,26,34)) b("Torso",-.5,.45,-.52,.36,.4,.05,C(245,205,80)) end})
person("Thief",{s=1.02,hair=62234425,hc=C(26,26,30),shirt=C(36,36,42),pants=C(30,30,36),sleeve="long",glove=C(20,20,22),f=function(b) b("Head",0,.12,0,1.3,.36,1.3,C(16,16,18)) for _,y in {-.6,-.1,.4} do b("Torso",0,y,0,2.04,.2,1.04,C(230,230,230)) end b("LA",0,-1.3,.5,1.7,1.9,1.7,C(150,120,80),"Bit",nil,Enum.PartType.Ball) end})
-- dogs
local function dog(name,c1,c2,col) local m=Instance.new("Model") m.Name=name m.Parent=cast
  local function b(l,x,y,z,sx,sy,sz,c,nm,r,sh,mt) local p=Instance.new("Part") p.Anchored=true p.CanCollide=false p.CanQuery=false p.CanTouch=false p.Size=V(sx,sy,sz) p.Color=c p.Material=mt or SP p.TopSurface=0 p.BottomSurface=0 if sh then p.Shape=sh end p:SetAttribute("L",l) p:SetAttribute("O",CF(x,y,z)*(r or CFrame.new())) p.Name=nm or "P" p.Parent=m return p end
  b("Body",0,0,0,1.15,1.1,2.2,c1) b("Body",0,-.2,-.75,1.17,.72,.75,c2) b("Body",0,.2,-.92,1.24,.3,.5,col)
  b("Head",0,.35,-.35,1.15,1.05,1.0,c1) b("Head",0,.12,-1.0,.62,.5,.5,c2) b("Head",0,.32,-1.27,.26,.2,.12,C(24,20,22)) b("Head",0,.0,-1.0,.5,.12,.45,C(200,70,80),"Tongue") b("Head",0,-.14,-.98,.56,.16,.5,c2,"Jaw")
  for _,s in {-1,1} do b("Head",.28*s,.5,-.86,.17,.24,.05,C(24,20,22),"Eye") b("Head",.24*s,.56,-.89,.06,.08,.03,C(255,255,255),"Eye") b("Head",.6*s,.42,-.2,.22,.75,.5,c1:Lerp(C(0,0,0),.28),"Ear",A(0,0,.18*s)) end
  b("Tail",0,.4,.1,.26,.95,.26,c1) b("Tail",0,.85,.1,.28,.2,.28,c2)
  for _,k in {"FL","FR","BL","BR"} do b(k,0,-.35,0,.36,.8,.4,c1) b(k,0,-.72,-.04,.38,.2,.48,c2) end end
dog("Waffles",C(214,150,78),C(250,232,204),C(214,50,50)) dog("DogB",C(70,62,64),C(220,216,214),C(70,130,220)) dog("DogC",C(244,240,232),C(180,140,104),C(90,180,90))
cast.Parent=RSt return #cast:GetChildren().." "..tostring(workspace.CurrentCamera.ViewportSize)
