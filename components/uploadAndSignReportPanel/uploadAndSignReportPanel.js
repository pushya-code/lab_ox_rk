var multipartFile2 = '';
$(document).ready(function(){
    $('.showEditRequestOnCancel').on('click', function(){
        $('#eSignRowShowBtn').show();
        $('#uploadReportRow').show();
        $('#editReviewPanel').show();
        $('#uploadRowShowBtn').hide();
        $('#uploadSignBtn').hide();
        $('#eSignatureRow').hide();
        $('#uploadAndSignReportPanel').hide();
    });
    $('#uploadRowShowBtn').on('click', function(){
        $(this).hide();
        $('#eSignRowShowBtn').show();
        $('#uploadReportRow').show();
        $('#uploadSignBtn').hide();
        $('#eSignatureRow').hide();
    });
    $('#eSignRowShowBtn').on('click', function(){
        $(this).hide();
        $('#uploadRowShowBtn').show();
        $('#uploadReportRow').hide();
        $('#uploadSignBtn').show();
        $('#eSignatureRow').show();
    });
    $('#uploadSignBtn').on('click', function(){
        var jsObj = JSUTIL.buildFormDataJSON('uploadAndSignReportInput');
        JSUTIL.callAJAXPost(JSUTIL.getUrl('/document/sign_uploaded_file'), JSON.stringify(jsObj), callbackAfterCompleteSigning);
    });
    $('#reportInput').on('change', function (e) {
        $('#reportNameText').text(e.target.files[0].name);
        multipartFile2 = e.target.files[0];
    });
});
function callbackAfterCompleteSigning(response){
    console.log(response);
    // JSUTIL.callAJAXFormPost('eSignedReportUploadForm', callbackSuccessFlagUpdate);
}
function callbackSuccessFlagUpdate(response){
    console.log(response);
    location.reload();
}