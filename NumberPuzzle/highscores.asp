<%@ Language="VBScript" %>
<%
Response.ContentType = "application/json"

Dim fso, file, filePath, scores, json, name, gridSize, time, action

filePath = Server.MapPath("highscores.json")

If Request.ServerVariables("REQUEST_METHOD") = "POST" Then
    ' Get data from AJAX
    name = Request.Form("name")
    gridSize = Request.Form("gridSize")
    time = Request.Form("time")

    ' Read existing file
    Set fso = Server.CreateObject("Scripting.FileSystemObject")
    If fso.FileExists(filePath) Then
        Set file = fso.OpenTextFile(filePath, 1)
        json = file.ReadAll()
        file.Close
    Else
        json = "[]"
    End If

    ' Parse JSON manually
    Set scores = Server.CreateObject("Scripting.Dictionary")
    scores("json") = json

    ' Append new score as a JSON string manually
    Dim newRecord
    newRecord = "{""name"":""" & name & """,""gridSize"":" & gridSize & ",""formattedTime"":""" & time & """,""createdAt"":""" & Now() & """}"

    If json = "[]" Then
        json = "[" & newRecord & "]"
    Else
        json = Left(json, Len(json)-1) & "," & newRecord & "]"
    End If

    ' Save updated JSON
    Set file = fso.OpenTextFile(filePath, 2, True)
    file.Write json
    file.Close

    Response.Write "{""success"":true,""message"":""Score saved!""}"

Else
    ' GET: Load scores
    On Error Resume Next
    Set fso = Server.CreateObject("Scripting.FileSystemObject")
    If fso.FileExists(filePath) Then
        Set file = fso.OpenTextFile(filePath, 1)
        json = file.ReadAll()
        file.Close
        Response.Write json
    Else
        Response.Write "[]"
    End If
End If
%>
