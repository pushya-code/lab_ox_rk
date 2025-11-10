$(document).ready(function(){
    $('.showAllTestAndParametersOnCancel').on('click', function() {
        $('#newTestPanel').hide();
        $('#editTestPanel').hide();
        $('#editTestSaveBtn').hide();
        $('.recordEditBtn').show();
        $('#allTestAndParametersPanel').show();
        $('.editTestInput[name="jobCardReportFormat"]').val('');
        $('.editTestInput[name="analysisReportFormat"]').val('');
    });
    $('#newTestSaveBtn').on('click', function() {
        const readingInput = $('.newTestInput[name="numberOfReadings"]');
        const value = parseInt(readingInput.val(), 10);
        if (value < 0) {
            readingInput.val(0); // Reset to 0 or valid default
            return; // Stop the save
        }
        JSUTIL.startSpinner();
        var testObj = JSUTIL.buildFormDataJSON('newTestInput');
        JSUTIL.callAJAXPost(JSUTIL.getUrl('/data/LabService/create'), JSON.stringify(testObj), callbackAfterTestCreateAndUpdate);
    });
}); 
function callbackAfterTestCreateAndUpdate(response){
    console.log(response);
    location.reload();
}