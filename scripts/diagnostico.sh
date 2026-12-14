echo "== DNS"; getent hosts pacificadores.org www.pacificadores.org; dig +short pacificadores.org A pacificadores.org NS 2>/dev/null
echo "== HTTP corpo"; curl -s -m 20 -D - http://pacificadores.org/paci27-manual/ | head -30
echo "== HTTP raiz"; curl -s -m 20 -D - http://pacificadores.org/ | head -20
echo "== HTTPS erro"; curl -sv -m 20 -o /dev/null https://pacificadores.org/paci27-manual/ 2>&1 | grep -E "subject|issuer|expire|SSL|error|Connected" | head
echo "== certificado"; echo | timeout 10 openssl s_client -connect pacificadores.org:443 -servername pacificadores.org 2>/dev/null | openssl x509 -noout -subject -issuer -dates
echo "== www"; curl -s -m 20 -o /dev/null -w '%{http_code} %{redirect_url}\n' https://www.pacificadores.org/
echo "== RDAP (registro do domínio)"; curl -s -m 20 -L https://rdap.org/domain/pacificadores.org | python3 -c "
import json,sys
d=json.load(sys.stdin)
print('status:', d.get('status'))
for e in d.get('events',[]): print(e.get('eventAction'), e.get('eventDate'))
print('ns:', [n.get('ldhName') for n in d.get('nameservers',[])])
for ent in d.get('entities',[]):
  if 'registrar' in ent.get('roles',[]):
    v=ent.get('vcardArray',[None,[]])[1]; print('registrar:', [x[3] for x in v if x[0]=='fn'])
"
echo "== FTP (porta 21 do servidor cadastrado em FTP_SERVER)"
if [ -n "$FTP_SERVER" ]; then
  h="${FTP_SERVER#ftp://}"; h="${h#ftps://}"; h="${h%%/*}"
  [ "$h" != "$FTP_SERVER" ] && echo "aviso: FTP_SERVER tem prefixo ou caminho; o certo é só o nome do servidor"
  getent hosts "$h" >/dev/null && echo "nome do servidor resolve no DNS" || echo "nome do servidor NÃO resolve no DNS"
  timeout 15 bash -c "exec 3<>/dev/tcp/$h/21 && head -c 120 <&3" && echo "porta 21 respondeu" || echo "porta 21 não respondeu em 15 s"
else echo "sem FTP_SERVER"; fi
