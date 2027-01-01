import re,ast,html
s=open('/tmp/dogchat_u.txt').read()
def block(mark):
    i=s.index(mark); a=s.rfind('<parameter name="code">',0,i)+len('<parameter name="code">'); return s[a:s.index('</parameter>',i)]
cast=block('local cast=Instance.new("Folder")'); sets=block('local sets=Instance.new("Folder")')
i=s.index("-- TICKET (A) and DOG (B)"); a=s.rfind('<parameter name="edits">',0,i)+24; film=ast.literal_eval(s[a:s.index('</parameter>',i)])[0]['new_string']
def lit(t,p):  # lua string literal at p
    assert t[p]=='"',t[p-20:p+20]; q=p+1; o=''
    while t[q]!='"':
        if t[q]=='\\': o+={'n':'\n'}.get(t[q+1],t[q+1]); q+=2
        else: o+=t[q]; q+=1
    return o,q+1
miss=[]
def patch(src,code):
    p=0
    while True:
        m=re.compile(r'(?<![\w.])R\("').search(code,p)
        if not m: return src
        x,q=lit(code,m.end()-1); assert code[q]==','; y,q=lit(code,q+1); p=q
        if x in src: src=src.replace(x,y,1)
        else: miss.append(x[:60])
p1=block('local a=src:find("local PR={",1,true)'); p2=block('night={0,.6,C(128,134,184)')
k=p1.index('local a=src:find("local PR='); film=patch(film,p1[:k]); pr=p1[p1.index('[[local PR=')+2:p1.index(']]..src:sub(b)')]; a=film.index('local PR={'); film=film[:a]+pr+film[film.index('\n',a):]; film=patch(film,p1[k:])
film=patch(film,p2); film=film.replace('CF(x,6,-9.17)','CF(x+.01,6,-9.17)')
sets=sets.replace('sets.Parent=RSt local n=0','for k=1,2 do sets.Bed["Eye"..k].Color=C(190,170,40) sets.Bed["Pu"..k].Size=V(.07,.2,.1) end\nsets.Parent=RSt local n=0')
print('MISS',miss,len(cast),len(sets),len(film))
open('film.lua','w').write(film); open('cast.lua','w').write(cast); open('sets.lua','w').write(sets)
n=[0]
def item(c,name,kids='',src=None):
    n[0]+=1; pr=f'<string name="Name">{name}</string>'
    if src is not None: pr+='<ProtectedString name="Source"><![CDATA['+src.replace(']]>',']] >')+']]></ProtectedString>'
    return f'<Item class="{c}" referent="R{n[0]}"><Properties>{pr}</Properties>{kids}</Item>'
x='<roblox version="4">'+item('Workspace','Workspace')+item('ReplicatedStorage','ReplicatedStorage')+item('ServerStorage','ServerStorage',item('ModuleScript','BuildCast',src='return function()\n'+cast+'\nend')+item('ModuleScript','BuildSets',src='return function()\n'+sets+'\nend'))+item('StarterPlayer','StarterPlayer',item('StarterPlayerScripts','StarterPlayerScripts',item('LocalScript','Film',src=film)))+item('Lighting','Lighting')+'</roblox>'
open('/mnt/user-data/outputs/InThisTown.rbxlx','w').write(x); print(len(x))
