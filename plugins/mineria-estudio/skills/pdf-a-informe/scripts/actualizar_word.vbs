' Uso: cscript //nologo actualizar_word.vbs "C:\ruta\informe.docx"
' Abre el .docx con Word, actualiza el índice y los campos, guarda y exporta un PDF junto al archivo.
' Se usa VBS porque New-Object -ComObject Word.Application falla en esta PC (TYPE_E_CANTLOADLIBRARY).
Dim fso, ruta, pdf, w, doc
Set fso = CreateObject("Scripting.FileSystemObject")
If WScript.Arguments.Count < 1 Then
  WScript.Echo "Falta la ruta del .docx"
  WScript.Quit 1
End If
ruta = fso.GetAbsolutePathName(WScript.Arguments(0))
pdf = fso.BuildPath(fso.GetParentFolderName(ruta), fso.GetBaseName(ruta) & ".pdf")
Set w = CreateObject("Word.Application")
w.Visible = False
w.DisplayAlerts = 0
Set doc = w.Documents.Open(ruta)
If doc.TablesOfContents.Count > 0 Then doc.TablesOfContents(1).Update
doc.Fields.Update
doc.Repaginate
WScript.Echo "Paginas: " & doc.ComputeStatistics(2)
WScript.Echo "Palabras: " & doc.ComputeStatistics(0)
doc.Save
doc.SaveAs2 pdf, 17
doc.Close 0
w.Quit
WScript.Echo "PDF: " & pdf
