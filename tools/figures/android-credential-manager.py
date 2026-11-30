from iso import *

NAME = "android-credential-manager"
rows = read_parts(NAME)

phone = ('<rect class="b f" x="70" y="22" width="130" height="296" rx="18" pathLength="1"/>'
         '<rect class="t" x="80" y="44" width="110" height="256" rx="4" pathLength="1"/>'
         '<path class="t" d="M120 33h30" pathLength="1"/><circle class="t" cx="160" cy="33" r="2.5" pathLength="1"/>'
         '<path class="w" d="M90 60h60M90 72h80M90 84h44" pathLength="1"/>')
sheet = ('<path class="f" d="M80 300V166q0-12 12-12h86q12 0 12 12V300" pathLength="1"/>'
         '<path class="t" d="M122 164h26" pathLength="1"/>'
         '<rect class="fk" x="90" y="274" width="90" height="16" rx="8" pathLength="1"/>')
pw = ('<rect class="t" x="90" y="176" width="90" height="26" rx="3" pathLength="1"/>'
      + "".join(f'<circle class="fk" cx="{102+i*10}" cy="189" r="2.4" pathLength="1"/>' for i in range(5)))
keyd = "M300 76a34 34 0 1 0 0.1 0Z M300 98a12 12 0 1 1 -0.1 0Z"
pk = ('<rect class="t" x="90" y="208" width="90" height="26" rx="3" pathLength="1"/>'
      '<circle class="t" cx="104" cy="221" r="5" pathLength="1"/><path class="t" d="M109 221h16v5M120 221v4" pathLength="1"/>'
      f'<path class="fl h" d="{keyd}" fill-rule="evenodd"/>'
      '<circle class="b f" cx="300" cy="110" r="34" pathLength="1"/><circle class="t" cx="300" cy="110" r="12" pathLength="1"/>'
      '<path d="M334 104H414V116H404V134H394V124H384V138H374V116H334" class="f" pathLength="1"/>'
      '<path class="dsh" d="M180 221C230 221 240 160 268 132"/>')
gg = ('<rect class="t" x="90" y="240" width="90" height="26" rx="3" pathLength="1"/>'
      '<circle class="t" cx="104" cy="253" r="6" pathLength="1"/><path class="t" d="M116 253h50" pathLength="1"/>'
      '<circle class="b f" cx="304" cy="244" r="32" pathLength="1"/><circle cx="304" cy="234" r="10" pathLength="1"/>'
      '<path d="M286 262q18-22 36 0" pathLength="1"/>'
      '<path class="dsh" d="M180 253C220 253 240 248 270 246"/>')
body = [g([phone], "1", 0), g([sheet], "2", .4), g([pw], "3", .7), g([pk], "4", .8), g([gg], "5", 1.0)]
cos = [callout(1, 30, 40, 72, 60, "1", 1.6, rows), callout(2, 30, 160, 82, 170, "2", 1.7, rows), callout(3, 30, 250, 92, 189, "3", 1.8, rows),
       callout(4, 400, 40, 324, 86, "4", 1.9, rows), callout(5, 410, 310, 326, 266, "5", 2.0, rows)]
save(NAME, 440, 340, "Front view: an Android phone shows the system credential sheet with a password, a passkey and a Google account, beside a large key and an account badge.", body, cos)
